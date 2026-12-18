import { expect, test } from "@playwright/test";
import { mockGithub } from "./helpers";

for (const [width, height] of [[360, 800], [390, 844], [768, 1024]]) {
	test(`${width}x${height}: foto inteira, com nome e CTA acima do terminal`, async ({ page }, testInfo) => {
		test.skip(testInfo.project.name === "mobile", "define o próprio viewport");
		await page.setViewportSize({ width, height });
		await mockGithub(page);
		await page.goto("./");
		const photo = page.locator("#hero img[alt='Caio Maciel']");
		await expect(photo).toHaveCSS("object-fit", "contain");
		const terminal = (await page.getByTestId("debug-terminal").boundingBox())!;
		for (const target of [photo, page.locator("#hero h1"), page.getByRole("button", { name: /CV/ })]) {
			const box = (await target.boundingBox())!;
			expect(box.y).toBeGreaterThanOrEqual(44);
			expect(box.y + box.height).toBeLessThanOrEqual(terminal.y);
		}
		const box = (await photo.boundingBox())!;
		expect(box.height).toBeGreaterThanOrEqual(150);
		expect(Math.abs(box.x + box.width / 2 - width / 2)).toBeLessThanOrEqual(2);
	});
}
