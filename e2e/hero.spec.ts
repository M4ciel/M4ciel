import { expect, test } from "@playwright/test";
import { mockGithub } from "./helpers";

test.beforeEach(async ({ page }) => {
	await mockGithub(page);
	await page.goto("./");
});

test("guias: valores medidos, decorativas, plenas no load e discretas depois", async ({ page }) => {
	const guides = page.getByTestId("name-guides");
	const overlay = guides.locator(".name-guides__overlay");
	const { width, height } = await page
		.locator("#hero h1")
		.evaluate((el: HTMLElement) => ({ width: el.offsetWidth, height: el.offsetHeight }));
	await expect(page.getByTestId("guides-size")).toHaveText(`${width} × ${height}`);
	await expect(overlay).toHaveCSS("opacity", "1");
	await expect(overlay).toHaveCSS("opacity", "0.3", { timeout: 6000 });
	await expect(page.locator("#hero h1")).toHaveAccessibleName("Caio Maciel");
});

test("sem overflow horizontal, inclusive em 320px", async ({ page }) => {
	for (const width of [320, page.viewportSize()!.width]) {
		await page.setViewportSize({ width, height: 844 });
		await expect(page.getByTestId("guides-size")).toBeAttached();
		const overflow = await page.evaluate(() =>
			Math.max(
				...[...document.querySelectorAll("#hero *:not(canvas)")].map(
					(el) => el.getBoundingClientRect().right,
				),
			) - document.documentElement.clientWidth,
		);
		expect(overflow).toBeLessThanOrEqual(0);
	}
});
