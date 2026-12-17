import type { Page } from "@playwright/test";

export const SECTIONS = [
	"hero",
	"about",
	"experience",
	"projects",
	"techs",
	"data-journey",
	"contact",
] as const;

/** Pasta de saída: .shots/<SHOTS_NAME ou "current">/<projeto> */
export const shotsDir = (project: string) =>
	`.shots/${process.env.SHOTS_NAME ?? "current"}/${project}`;

/** Esconde a navbar fixa (nav.fixed) para não aparecer no meio dos prints. */
export async function hideNavbar(page: Page) {
	await page.addStyleTag({
		content: "nav.fixed { visibility: hidden !important; }",
	});
}

/** Rola a página inteira aos poucos (dispara animações whileInView) e volta ao topo. */
export async function scrollThrough(page: Page, stepDelayMs = 250) {
	const height = await page.evaluate(() => document.documentElement.scrollHeight);
	const vh = page.viewportSize()?.height ?? 900;
	const step = Math.round(vh * 0.6);
	for (let y = 0; y < height; y += step) {
		await page.evaluate((top) => window.scrollTo(0, top), y);
		await page.waitForTimeout(stepDelayMs);
	}
}
