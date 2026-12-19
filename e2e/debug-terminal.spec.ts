import { expect, test, type Page } from "@playwright/test";
import { makeDeterministic } from "./helpers";

const terminal = (page: Page) => page.getByTestId("debug-terminal");
const log = (page: Page) => page.locator('[role="log"]');

test.beforeEach(async ({ page }) => {
	await makeDeterministic(page);
	await page.goto("./");
	await page.waitForLoadState("networkidle");
});

test("sobe com os logs de boot e com o terminal sempre expandido", async ({ page }) => {
	await expect(log(page)).toContainText(/boot\s+app mounted \(react \d+\.\d+\.\d+\)/);
	await expect(log(page)).toContainText(/i18n\.init\s+lang \w+ · \d+ keys/);
	await expect(log(page)).toContainText(/GET api\.github\.com\/users\/M4ciel\/repos\s+200\s+\d+ms/);
	await expect(log(page)).toContainText(/section\.enter\s+#hero\s+visible after \d+\.\ds/);
	await expect(terminal(page)).toBeVisible();
	// Sem botão de recolher e sem nada focável dentro.
	await expect(terminal(page).locator("a, button, input, textarea, select, [tabindex]")).toHaveCount(0);
	await expect(log(page)).toHaveAttribute("aria-live", "off");
	await expect(terminal(page)).toHaveAttribute("aria-hidden", "true");
});

test("ao cruzar 768px o observer de seções passa a usar a nova altura do terminal", async ({ page }, testInfo) => {
	test.skip(testInfo.project.name === "mobile", "o teste redimensiona a partir do desktop");
	await page.addInitScript(() => {
		const margins: string[] = [];
		(window as unknown as { margins: string[] }).margins = margins;
		const Original = window.IntersectionObserver;
		window.IntersectionObserver = class extends Original {
			constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
				super(callback, options);
				if (options?.threshold === 0.15 && options.rootMargin) margins.push(options.rootMargin);
			}
		};
	});
	await page.reload();
	await page.waitForLoadState("networkidle");
	const margins = () => page.evaluate(() => (window as unknown as { margins: string[] }).margins);
	expect((await margins()).at(-1)).toBe("0px 0px -190px 0px");
	await page.setViewportSize({ width: 500, height: 900 });
	await expect.poll(async () => (await margins()).at(-1)).toBe("0px 0px -64px 0px");
});

test("clicar numa aba da navbar adiciona uma linha nav.click", async ({ page }, testInfo) => {
	if (testInfo.project.name === "mobile") {
		await page.getByRole("button", { name: "Menu" }).click();
		await page.getByRole("dialog").locator('a[href="#about"]').click();
	} else {
		await page.locator('nav a[href="#about"]:visible').click();
	}
	await expect(log(page)).toContainText(/nav\.click\s+→\s+#about \(smooth scroll \d+ms\)/, {
		timeout: 5000,
	});
});

test("trocar o idioma loga i18n.switch com a contagem real de chaves", async ({ page }) => {
	await page.getByRole("button", { name: /^PT,/ }).click();
	await expect(log(page)).toContainText(/i18n\.switch\s+en→pt\s+\d+ keys/);
});

test("o rodapé fica totalmente visível acima do terminal ao rolar até o fim", async ({ page }) => {
	await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
	await page.waitForTimeout(600);
	const footer = page.locator("footer");
	await expect(footer).toBeInViewport({ ratio: 1 });
	const footerBox = (await footer.boundingBox())!;
	const terminalBox = (await terminal(page).boundingBox())!;
	expect(footerBox.y + footerBox.height).toBeLessThanOrEqual(terminalBox.y + 1);
});

test("o botão de voltar ao topo fica acima do terminal", async ({ page }) => {
	await page.evaluate(() => window.scrollTo(0, 1500));
	const button = page.getByRole("button", { name: "Back to top" });
	await expect(button).toBeVisible();
	const buttonBox = (await button.boundingBox())!;
	const terminalBox = (await terminal(page).boundingBox())!;
	expect(buttonBox.y + buttonBox.height).toBeLessThanOrEqual(terminalBox.y);
	await page.getByRole("button", { name: /^PT,/ }).click();
	await expect(page.getByRole("button", { name: "Voltar ao topo" })).toBeVisible();
});

test("formulário inválido loga form.invalid sem vazar o que foi digitado", async ({ page }) => {
	await page.locator("#contact").scrollIntoViewIfNeeded();
	await page.locator('input[name="name"]').fill("SEGREDO-NOME");
	await page.locator('input[name="email"]').fill("SEGREDO-EMAIL");
	await page.locator('textarea[name="message"]').fill("curta");
	await page.locator('#contact form button[type="submit"]').click();
	await expect(log(page)).toContainText(/form\.invalid\s+2 fields/);
	await expect(log(page)).not.toContainText("SEGREDO");
});

test("hover num card de projeto loga project.hover com as estrelas reais", async ({ page }, testInfo) => {
	test.skip(testInfo.project.name === "mobile", "hover não existe em tela de toque");
	const card = page.locator('#projects [data-slot="card"]').first();
	await card.scrollIntoViewIfNeeded();
	await card.hover();
	await expect(log(page)).toContainText(/project\.hover\s+projeto-exemplo-web\s+stars:12/);
});

test("altura: 64px com 2 linhas inteiras no celular, 190px no desktop", async ({ page }, testInfo) => {
	await page.goto("./");
	const terminal = page.getByTestId("debug-terminal");
	const mobile = testInfo.project.name === "mobile";
	await expect(terminal).toContainText("section.enter");
	const box = (await terminal.boundingBox())!;
	expect(box.height).toBe(mobile ? 64 : 190);
	expect(box.y + box.height).toBe(page.viewportSize()!.height);
	const whole = await terminal.locator(".debug-terminal__lines").evaluate((el) => {
		const area = el.getBoundingClientRect();
		const panel = el.closest(".debug-terminal")!.getBoundingClientRect();
		return {
			insidePanel: area.top >= panel.top && area.bottom <= panel.bottom,
			visible: [...el.children].filter((line) => {
				const b = line.getBoundingClientRect();
				return b.top >= area.top - 0.5 && b.bottom <= area.bottom + 0.5;
			}).length,
		};
	});
	expect(whole.insidePanel).toBe(true);
	if (mobile) expect(whole.visible).toBe(2);
	// o que depende da altura acompanha
	await expect(page.locator("main")).toHaveCSS("padding-bottom", `${box.height}px`);
	await expect(page.locator("#about")).toHaveCSS("scroll-margin-bottom", `${box.height}px`);
});
