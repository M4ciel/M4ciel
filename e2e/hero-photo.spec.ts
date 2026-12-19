import { expect, test } from "@playwright/test";
import { mockGithub } from "./helpers";

for (const [width, height] of [[360, 800], [390, 844], [768, 1024]]) {
	for (const language of ["pt", "en"]) {
		test(`${width}x${height} (${language}): foto do peito para cima; nome, CTAs, Run e balão acima do terminal no load`, async ({ page }, testInfo) => {
			test.skip(testInfo.project.name === "mobile", "define o próprio viewport");
			await page.setViewportSize({ width, height });
			await mockGithub(page);
			await page.addInitScript((lng) => localStorage.setItem("i18nextLng", lng), language);
			await page.goto("./", { waitUntil: "networkidle" });
			await page.evaluate(() => document.fonts.ready);
			const photo = page.locator("#hero img[alt='Caio Maciel']");
			const frame = page.locator("#hero [role='tablist'] + div");
			const terminal = (await page.getByTestId("debug-terminal").boundingBox())!;
			for (const target of [
				frame,
				page.locator("#hero h1"),
				page.getByRole("button", { name: /CV/ }),
				page.locator("#hero a[href='#projects']"),
				page.locator("#hero").getByRole("button", { name: "Run" }),
				page.getByTestId("run-invite"),
			]) {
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
			await page.getByRole("tab", { name: "profile.json" }).click();
			expect((await frame.boundingBox())!.height).toBe(outer.height);
			expect(await page.getByRole("tabpanel").evaluate((el) => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(0);
		});
	}
}
