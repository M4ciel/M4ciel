import { expect, test } from "@playwright/test";
import { mockGithub } from "./helpers";

for (const [width, height] of [[360, 800], [390, 844], [768, 1024]]) {
	test(`${width}x${height}: foto do peito para cima, com nome e CTA acima do terminal`, async ({ page }, testInfo) => {
		test.skip(testInfo.project.name === "mobile", "define o próprio viewport");
		await page.setViewportSize({ width, height });
		await mockGithub(page);
		await page.goto("./");
		const photo = page.locator("#hero img[alt='Caio Maciel']");
		const frame = page.locator("#hero [role='tablist'] + div");
		const terminal = (await page.getByTestId("debug-terminal").boundingBox())!;
		for (const target of [frame, page.locator("#hero h1"), page.getByRole("button", { name: /CV/ })]) {
			const box = (await target.boundingBox())!;
			expect(box.y).toBeGreaterThanOrEqual(44);
			expect(box.y + box.height).toBeLessThanOrEqual(terminal.y);
		}
		const image = (await photo.boundingBox())!;
		const outer = (await frame.boundingBox())!;
		// do peito para cima: folga acima da cabeça, sobra cortada embaixo, sem cortar os lados
		expect(image.y - outer.y).toBeGreaterThanOrEqual(6);
		expect(image.y + image.height).toBeGreaterThan(outer.y + outer.height * 1.3);
		expect(image.width).toBeGreaterThanOrEqual(outer.width * 0.65);
		expect(image.width).toBeLessThanOrEqual(outer.width);
		expect(Math.abs(image.x + image.width / 2 - width / 2)).toBeLessThanOrEqual(2);
	});
}
