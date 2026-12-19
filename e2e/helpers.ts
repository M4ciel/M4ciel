import type { Page } from "@playwright/test";
import { readFileSync } from "node:fs";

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

const reposFixture = readFileSync(
	new URL("./fixtures/github-repos.json", import.meta.url),
	"utf-8",
);

/** Responde a API do GitHub com um fixture local (após 150 ms; ver `makeDeterministic`). */
export async function mockGithub(page: Page) {
	// O atraso de 150 ms fixa a ordem das linhas do terminal de debug
	// (`section.enter #hero` sempre antes do `GET`), senão ela varia entre execuções.
	await page.route("https://api.github.com/users/*/repos*", async (route) => {
		await new Promise((resolve) => setTimeout(resolve, 150));
		await route.fulfill({
			status: 200,
			contentType: "application/json",
			body: reposFixture,
		});
	});
}

/**
 * Deixa a página determinística para comparar prints entre branches:
 * - relógio fixo (a seção de projetos mostra "atualizado em <agora>");
 * - API do GitHub respondida por um fixture local;
 * - animações/transições CSS desligadas.
 * Chamar antes de `page.goto`.
 */
export async function makeDeterministic(page: Page) {
	await page.clock.setFixedTime(new Date("2026-01-15T12:00:00Z"));
	await mockGithub(page);
	// Sem movimento: os prints não podem pegar elementos no meio da entrada.
	await page.emulateMedia({ reducedMotion: "reduce" });
	// fora dos prints: o convite do Run só aparece na primeira visita
	await page.addInitScript(() => localStorage.setItem("caio-run-invite", "1"));
	await page.addInitScript(() => {
		const css =
			"*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}";
		const inject = () => {
			const style = document.createElement("style");
			style.textContent = css;
			document.head.appendChild(style);
		};
		if (document.head) inject();
		else document.addEventListener("DOMContentLoaded", inject);
	});
}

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

/**
 * As durações do terminal de debug (`123ms`) são medidas de verdade e variam a
 * cada execução. Só para o print `top.png`, troca os números por `0ms` no DOM,
 * para os prints continuarem comparáveis entre execuções (`123ms` → `0ms`, `3.8s` → `0.0s`). Não afeta o app.
 */
export async function normalizeTerminalForShot(page: Page) {
	await page.evaluate(() => {
		document
			.querySelectorAll('[data-testid="debug-terminal"] .debug-terminal__message')
			.forEach((el) => {
				el.textContent = (el.textContent ?? "")
					.replace(/\d+ms/g, "0ms")
					.replace(/\d+\.\ds/g, "0.0s");
			});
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
