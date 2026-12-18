import { expect, test, type Page } from "@playwright/test";
import { mockGithub } from "./helpers";

const scaleOf = (page: Page, testId: string, axis: "a" | "d") =>
	page.getByTestId(testId).evaluate((el, key) => {
		const transform = getComputedStyle(el).transform;
		return transform === "none" ? 1 : new DOMMatrix(transform)[key];
	}, axis);

const scrollAll = async (page: Page) => {
	const height = await page.evaluate(() => document.documentElement.scrollHeight);
	for (let y = 0; y <= height; y += 400) {
		await page.evaluate((top) => window.scrollTo(0, top), y);
		await page.waitForTimeout(60);
	}
};

test.beforeEach(async ({ page }) => {
	await mockGithub(page);
});

test("o que está na tela nunca é escondido; o resto entra ao rolar e o atributo sai", async ({ page }) => {
	await page.goto("./");
	await expect(page.locator("#projects h3").first()).toBeAttached();
	expect(await page.locator("#hero [data-reveal]").count()).toBe(0);
	expect(await page.locator('[data-reveal="pending"]').count()).toBeGreaterThan(10);
	await scrollAll(page);
	await expect(page.locator("[data-reveal]")).toHaveCount(0);
});

test("a barra de build acompanha o scroll", async ({ page }) => {
	await page.goto("./");
	expect(await scaleOf(page, "build-progress", "a")).toBeLessThan(0.02);
	await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
	await expect.poll(() => scaleOf(page, "build-progress", "a")).toBeGreaterThan(0.98);
});

test("a linha do git log se desenha conforme a leitura", async ({ page }) => {
	await page.goto("./");
	await page.evaluate(() => document.getElementById("experience")!.scrollIntoView());
	await page.waitForTimeout(300);
	const start = await scaleOf(page, "log-line", "d");
	expect(start).toBeLessThan(0.3);
	await page.evaluate(() => document.getElementById("data-journey")!.scrollIntoView());
	await expect.poll(() => scaleOf(page, "log-line", "d")).toBeGreaterThan(0.99);
});

test("prefers-reduced-motion: nada escondido e linha inteira", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await page.goto("./");
	await expect(page.locator("#projects h3").first()).toBeAttached();
	await expect(page.locator("[data-reveal]")).toHaveCount(0);
	expect(await scaleOf(page, "log-line", "d")).toBe(1);
});

test("ao cruzar 768px o rootMargin é recalculado sem esconder o que já apareceu", async ({ page }) => {
	await page.addInitScript(() => {
		const margins: string[] = [];
		Object.assign(window, { margins });
		const Native = window.IntersectionObserver;
		window.IntersectionObserver = class extends Native {
			constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
				super(callback, options);
				margins.push(options?.rootMargin ?? "");
			}
		};
	});
	const margins = () => page.evaluate(() => (window as unknown as { margins: string[] }).margins);
	const marginNow = () =>
		page.evaluate(() => {
			const height = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--terminal-h"));
			return `0px 0px -${height}px 0px`;
		});

	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto("./");
	await expect(page.locator("#projects h3").first()).toBeAttached();
	await page.evaluate(() => document.getElementById("about")!.scrollIntoView());
	const header = page.locator("#about header");
	await expect(header).toBeInViewport();
	await expect(header).not.toHaveAttribute("data-reveal");
	const before = await marginNow();
	const count = (await margins()).length;

	await page.setViewportSize({ width: 1280, height: 844 });
	const after = await marginNow();
	expect(after).not.toBe(before);
	await expect.poll(async () => (await margins()).slice(count)).toContain(after);
	await expect(header).not.toHaveAttribute("data-reveal");
});
