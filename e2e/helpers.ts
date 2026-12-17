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

/**
 * Esconde elementos flutuantes (navbar, botão scroll-to-top etc.) para não
 * aparecerem no meio dos prints. Chame antes de cada captura: alguns surgem só
 * depois do scroll. Elementos com position fixed/sticky ganham visibility:hidden.
 */
export async function hideFloating(page: Page) {
	await page.evaluate(() => {
		if (!document.getElementById("shots-hide-floating")) {
			const style = document.createElement("style");
			style.id = "shots-hide-floating";
			style.textContent =
				"nav.fixed, [data-shots-hidden] { visibility: hidden !important; }";
			document.head.appendChild(style);
		}
		const mark = () => {
			for (const el of document.querySelectorAll<HTMLElement>("body *")) {
				const pos = getComputedStyle(el).position;
				if (pos === "fixed" || pos === "sticky") {
					el.setAttribute("data-shots-hidden", "");
				}
			}
		};
		mark();
		// Elementos montados depois (ex.: botão que aparece após o scroll).
		const w = window as unknown as { __shotsObs?: MutationObserver };
		if (!w.__shotsObs) {
			w.__shotsObs = new MutationObserver(mark);
			w.__shotsObs.observe(document.body, { childList: true, subtree: true });
		}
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
