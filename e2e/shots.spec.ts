import { test } from "@playwright/test";
import { SECTIONS, hideNavbar, scrollThrough, shotsDir } from "./helpers";

test("screenshots: página inteira e por seção", async ({ page }, testInfo) => {
	const dir = shotsDir(testInfo.project.name);
	await page.goto("./");
	await page.waitForLoadState("networkidle");
	await scrollThrough(page);
	await page.evaluate(() => window.scrollTo(0, 0));
	await page.waitForTimeout(800);

	// Viewport do topo, com a navbar visível.
	await page.screenshot({ path: `${dir}/top.png` });

	// Daqui em diante a navbar fixa fica oculta.
	await hideNavbar(page);
	await page.screenshot({ path: `${dir}/full.png`, fullPage: true });

	for (const id of SECTIONS) {
		const el = page.locator(`#${id}`).first();
		if ((await el.count()) === 0) continue;
		await el.scrollIntoViewIfNeeded();
		await page.waitForTimeout(900);
		await el.screenshot({ path: `${dir}/${id}.png` });
	}
});
