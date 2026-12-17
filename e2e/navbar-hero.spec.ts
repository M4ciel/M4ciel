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

	test("o hero cabe acima do terminal fixo (altura útil = 100svh − terminal)", async ({ page }) => {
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

		await page.evaluate(() => document.getElementById("projects")!.scrollIntoView());
		await expect(activeTab(page)).toHaveAttribute("href", "#projects");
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
