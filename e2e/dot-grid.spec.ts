import { expect, test, type Page } from "@playwright/test";
import { mockGithub } from "./helpers";

const grid = (page: Page) => page.getByTestId("dot-grid");

/** Contadores e maior opacidade de pixel lima a até 60px de um ponto do viewport. */
const state = (page: Page, at = { x: 0, y: 0 }) =>
	grid(page).evaluate((el: HTMLCanvasElement, { x, y }) => {
		const ratio = window.devicePixelRatio;
		const data = el.getContext("2d")!.getImageData(0, 0, el.width, el.height).data;
		let peak = 0;
		let near = 0;
		for (let i = 0; i < data.length; i += 4) {
			// lima: verde bem acima do azul
			if (data[i + 1] <= data[i + 2] + 40) continue;
			peak = Math.max(peak, data[i + 3] / 255);
			const px = (i / 4) % el.width;
			const py = Math.floor(i / 4 / el.width);
			if (Math.hypot(px / ratio - x, py / ratio - y) < 60) near++;
		}
		return { draws: Number(el.dataset.draws ?? 0), builds: Number(el.dataset.builds ?? 0), peak, near };
	}, at);

test.beforeEach(async ({ page }) => {
	await mockGithub(page);
	await page.goto("./");
	await page.waitForLoadState("networkidle");
});

test("canvas do tamanho do viewport, decorativo e sem fundos de página por cima", async ({ page }) => {
	await expect(grid(page)).toHaveAttribute("aria-hidden", "true");
	await expect(grid(page)).toHaveCSS("position", "fixed");
	await expect(grid(page)).toHaveCSS("pointer-events", "none");
	const size = await grid(page).evaluate((el: HTMLCanvasElement) => ({
		canvas: [el.width, el.height],
		viewport: [document.documentElement.clientWidth, window.innerHeight].map((v) =>
			Math.round(v * window.devicePixelRatio),
		),
	}));
	expect(size.canvas).toEqual(size.viewport);
	const backgrounds = await page
		.locator("main, main > div, section[id], footer")
		.evaluateAll((els) => els.map((el) => getComputedStyle(el).backgroundColor));
	for (const color of backgrounds) expect(color).toBe("rgba(0, 0, 0, 0)");
});

test("acende em qualquer seção, acompanha o scroll, repinta sem refazer a base e para quando parado", async ({ page }, testInfo) => {
	test.skip(testInfo.project.name === "mobile", "no toque a grade é estática");
	await page.evaluate(() => document.getElementById("projects")!.scrollIntoView({ behavior: "instant" }));
	const at = { x: 700, y: 300 };
	await page.mouse.move(200, 200);
	await page.mouse.move(at.x, at.y, { steps: 8 });
	await expect.poll(async () => (await state(page, at)).near).toBeGreaterThan(0);
	await page.waitForTimeout(600);
	const still = await state(page, at);
	expect(still.peak).toBeGreaterThan(0.15);
	expect(still.peak).toBeLessThan(0.65);
	expect(still.builds).toBe(1);
	await page.waitForTimeout(500);
	expect((await state(page, at)).draws).toBe(still.draws);

	// canvas fixo: rolando com o mouse parado, o realce continua sob o cursor
	await page.mouse.wheel(0, 500);
	await page.waitForTimeout(500);
	expect((await state(page, at)).near).toBe(still.near);

	// ao ir para longe, o rastro anterior é restaurado pela base
	await page.mouse.move(150, 600, { steps: 8 });
	await page.waitForTimeout(600);
	expect((await state(page, at)).near).toBe(0);
});

test("com movimento reduzido acende sem transição (um quadro por movimento)", async ({ page }, testInfo) => {
	test.skip(testInfo.project.name === "mobile", "no toque a grade é estática");
	await page.emulateMedia({ reducedMotion: "reduce" });
	await page.waitForTimeout(500);
	const idle = await state(page);
	expect(idle.peak).toBe(0);
	const at = { x: 900, y: 320 };
	await page.mouse.move(at.x, at.y);
	await page.waitForTimeout(400);
	const moved = await state(page, at);
	expect(moved.draws).toBe(idle.draws + 1);
	expect(moved.near).toBeGreaterThan(0);
});

test("toque não acende a grade", async ({ page }, testInfo) => {
	test.skip(testInfo.project.name !== "mobile", "só no toque");
	await page.touchscreen.tap(200, 300);
	await page.waitForTimeout(400);
	expect((await state(page)).peak).toBe(0);
});
