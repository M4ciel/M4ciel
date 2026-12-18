import { expect, test } from "@playwright/test";
import { makeDeterministic } from "./helpers";

for (const width of [768, 900]) {
	test(`tablet ${width}px: idioma e menu na tela, sem números de linha sobre o conteúdo`, async ({ page }, testInfo) => {
		test.skip(testInfo.project.name === "mobile", "define a própria largura");
		await page.setViewportSize({ width, height: 900 });
		await makeDeterministic(page);
		await page.goto("./");

		const menu = page.getByRole("button", { name: "Menu" });
		const en = page.getByRole("button", { name: /^EN,/ });
		for (const control of [menu, en]) {
			const box = (await control.boundingBox())!;
			expect(box.x + box.width).toBeLessThanOrEqual(width);
		}
		await expect(page.getByTestId("hero-line-numbers")).toBeHidden();
		await expect(page.getByTestId("about-line-numbers")).toBeHidden();
		await menu.click();
		await expect(page.getByRole("dialog").locator('a[href="#contact"]')).toBeVisible();
	});
}
