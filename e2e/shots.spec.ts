import { expect, test } from "@playwright/test";
import {
	SECTIONS,
	hideFloating,
	makeDeterministic,
	normalizeTerminalForShot,
	scrollThrough,
	shotsDir,
} from "./helpers";

test("screenshots: página inteira e por seção", async ({ page }, testInfo) => {
	const dir = shotsDir(testInfo.project.name);
	await makeDeterministic(page);
	await page.goto("./");
	await page.waitForLoadState("networkidle");
	await scrollThrough(page);
	await page.evaluate(() => window.scrollTo(0, 0));
	await page.waitForTimeout(800);

	// Viewport do topo, com a navbar e o terminal de debug visíveis.
	await normalizeTerminalForShot(page);
	await page.screenshot({ path: `${dir}/top.png` });

	// Daqui em diante navbar, terminal, botão scroll-to-top e outros fixed/sticky ficam ocultos.
	await hideFloating(page);
	await page.screenshot({ path: `${dir}/full.png`, fullPage: true });

	for (const id of SECTIONS) {
		const el = page.locator(`#${id}`);
		// Seção ausente (id renomeado/removido) é erro, não print pulado em silêncio.
		await expect(el, `seção #${id} deve existir uma única vez`).toHaveCount(1);
		// Topo da seção no topo da viewport: com o `scroll-padding-bottom` do terminal,
		// `scrollIntoViewIfNeeded` deixava parte de seções de ~850 px acima da tela (print escuro).
		await el.evaluate((node) => node.scrollIntoView({ block: "start" }));
		await page.waitForTimeout(900);
		await hideFloating(page); // o botão scroll-to-top pode surgir após o scroll
		await el.screenshot({ path: `${dir}/${id}.png` });
	}
});
