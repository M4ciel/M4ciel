import { expect, test, type Page } from "@playwright/test";
import { makeDeterministic, mockGithub } from "./helpers";

const terminal = (page: Page) => page.getByTestId("debug-terminal");
const activeTab = (page: Page) => page.locator('nav a[aria-current="location"]:visible');

test.describe("com a página determinística", () => {
	test.beforeEach(async ({ page }) => {
		await makeDeterministic(page);
		await page.goto("./");
		await page.waitForLoadState("networkidle");
	});

	test("o hero cabe acima do terminal fixo (altura útil = 100svh − terminal)", async ({ page }, testInfo) => {
		// no celular a foto maior empurra o fim do hero; nome e CTA são cobertos em hero-photo.spec
		test.skip(testInfo.project.name === "mobile", "o hero rola no celular");
		const hero = (await page.locator("#hero").boundingBox())!;
		const term = (await terminal(page).boundingBox())!;
		expect(hero.y + hero.height).toBeLessThanOrEqual(term.y + 1);
		// CTA principal e linha de status visíveis, nada atrás do terminal.
		const cta = (await page.getByRole("button", { name: /CV/ }).boundingBox())!;
		expect(cta.y + cta.height).toBeLessThanOrEqual(term.y);
		const status = (await page.locator("#hero p", { hasText: /available|disponível/ }).boundingBox())!;
		expect(status.y + status.height).toBeLessThanOrEqual(term.y);
	});

	test("números de linha são decorativos e somem no mobile", async ({ page }, testInfo) => {
		const lines = page.getByTestId("hero-line-numbers");
		await expect(lines).toHaveAttribute("aria-hidden", "true");
		if (testInfo.project.name === "mobile") await expect(lines).toBeHidden();
		else await expect(lines).toBeVisible();
	});

	test("abas com nome de arquivo e nome acessível i18n; scroll-spy marca a aba ativa", async ({ page }, testInfo) => {
		test.skip(testInfo.project.name === "mobile", "as abas ficam no menu no mobile");
		const home = page.locator('nav a[href="#hero"]', { hasText: "home.tsx" });
		await expect(home).toHaveAttribute("aria-label", "Home (home.tsx)");
		await expect(activeTab(page)).toHaveAttribute("href", "#hero");

		await page.locator('nav a[href="#about"]:visible').click();
		await expect(activeTab(page)).toHaveAttribute("href", "#about");
		// Espera o smooth scroll do clique terminar antes de rolar por código.
		await expect(page.locator('[role="log"]')).toContainText("nav.click");

		await page.evaluate(() => document.getElementById("projects")!.scrollIntoView());
		await expect(activeTab(page)).toHaveAttribute("href", "#projects");
	});

	test("a aba clicada não é sobrescrita durante o smooth scroll e contact fica ativa", async ({ page }, testInfo) => {
		const contact = async () => {
			if (testInfo.project.name === "mobile") {
				await page.getByRole("button", { name: "Menu" }).click();
				await page.getByRole("dialog").locator('a[href="#contact"]').click();
			} else {
				await page.locator('nav a[href="#contact"]:visible').click();
			}
		};
		// Registra todas as abas que ficaram ativas na navbar desktop durante o trajeto.
		await page.evaluate(() => {
			const seen: string[] = [];
			(window as unknown as { seen: string[] }).seen = seen;
			new MutationObserver(() => {
				const href = document
					.querySelector('nav a[aria-current="location"]')
					?.getAttribute("href");
				if (href && seen.at(-1) !== href) seen.push(href);
			}).observe(document.querySelector("nav")!, { attributes: true, subtree: true });
		});
		await contact();
		await page.waitForTimeout(1200);
		const seen = await page.evaluate(() => (window as unknown as { seen: string[] }).seen);
		// Só a aba de partida e a clicada: nenhuma das seções atravessadas no caminho.
		// (`#hero`, a aba de partida, pode ou não ser registrada: abrir o menu mexe na nav.)
		expect(seen.filter((href) => href !== "#hero")).toEqual(["#contact"]);
	});

	test("no fim da página a última aba (contact) fica ativa", async ({ page }, testInfo) => {
		test.skip(testInfo.project.name === "mobile", "as abas ficam no menu no mobile");
		await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
		await expect(activeTab(page)).toHaveAttribute("href", "#contact");
		await page.mouse.wheel(0, -20000);
		await expect(activeTab(page)).toHaveAttribute("href", "#hero");
	});

	test("trocar PT/EN atualiza hero e navbar (textos i18n)", async ({ page }) => {
		await expect(page.locator("#hero")).toContainText("// hello, world");
		await page.getByRole("button", { name: /^PT,/ }).click();
		await expect(page.locator("#hero")).toContainText("// olá, mundo");
		await expect(page.locator("#hero")).toContainText('"Engenheiro de Software"');
		await expect(page.getByRole("button", { name: /^PT,/ })).toHaveAttribute("aria-pressed", "true");
	});

	test("foco por teclado é visível nas abas", async ({ page }, testInfo) => {
		test.skip(testInfo.project.name === "mobile", "abas ficam no menu no mobile");
		await page.keyboard.press("Tab");
		const focused = page.locator('nav a:focus-visible');
		await expect(focused).toHaveAttribute("href", "#hero");
		const shadow = await focused.evaluate((el) => getComputedStyle(el).boxShadow);
		expect(shadow).not.toBe("none");
	});
});

test.describe("movimento", () => {
	test.beforeEach(async ({ page }) => {
		// Sem makeDeterministic: ele desliga todas as animações.
		await mockGithub(page);
	});

	test("cursor pisca por padrão", async ({ page }) => {
		await page.goto("./");
		const name = await page.locator("#hero .cursor-block").evaluate((el) => getComputedStyle(el).animationName);
		expect(name).toBe("cursor-blink");
	});

	test("prefers-reduced-motion: cursor estático", async ({ page }) => {
		await page.emulateMedia({ reducedMotion: "reduce" });
		await page.goto("./");
		const names = await page
			.locator(".cursor-block")
			.evaluateAll((els) => els.map((el) => getComputedStyle(el).animationName));
		expect(names.length).toBeGreaterThan(0);
		for (const name of names) expect(name).toBe("none");
	});
});
