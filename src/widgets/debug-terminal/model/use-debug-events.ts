import { useEffect, version as reactVersion } from "react";
import i18n from "@/shared/i18n";
import { logEvent } from "@/shared/lib";

/** Seções da home observadas (ids existentes no DOM). */
const SECTION_IDS = [
	"hero",
	"about",
	"experience",
	"data-journey",
	"techs",
	"projects",
	"contact",
] as const;

// Estado de módulo: sobrevive ao double-mount do StrictMode (dev), então
// "uma vez" é uma vez de verdade.
let booted = false;
let mountedAt: number | null = null;
const enteredSections = new Set<string>();

/** Conta as folhas (strings) de um bundle de traduções. Contagem real. */
export function countKeys(value: unknown): number {
	if (value === null || typeof value !== "object") return 1;
	return Object.values(value as Record<string, unknown>).reduce<number>(
		(sum, child) => sum + countKeys(child),
		0,
	);
}

const baseLanguage = (code: string | undefined) => (code ?? "pt").split("-")[0];

/**
 * Liga os eventos do site ao log de debug sem mexer nos componentes:
 * - boot / i18n.init (uma vez);
 * - section.enter via IntersectionObserver (uma vez por seção);
 * - i18n.switch ao trocar de idioma;
 * - download do CV (delegação de clique em `a[download]`).
 * Os demais eventos (nav, GET repos, POST /contact, hover) são logados no ponto
 * de origem com `logEvent`.
 */
export function useDebugEvents() {
	useEffect(() => {
		mountedAt ??= performance.now();
		const t0 = mountedAt;

		if (!booted) {
			booted = true;
			logEvent("OK", `boot  app mounted (react ${reactVersion})`);
			const lang = baseLanguage(i18n.language);
			const keys = countKeys(i18n.getResourceBundle(lang, "translation"));
			logEvent("INFO", `i18n.init  lang ${lang} · ${keys} keys`);
		}

		// Seção entrando na tela: uma vez por seção. O tempo é desde que as
		// seções foram montadas até aparecerem no viewport (não é tempo de build).
		// O terminal fixo cobre o rodapé da viewport: só conta como "visível" o que
		// aparece acima dele. A altura muda no breakpoint de 768px, então o observer
		// (cujo rootMargin é fixo) é recriado quando o media query muda.
		let observer: IntersectionObserver | undefined;
		const observeSections = () => {
			observer?.disconnect();
			const terminalHeight =
				parseFloat(
					getComputedStyle(document.documentElement).getPropertyValue("--terminal-h"),
				) || 0;
			observer = new IntersectionObserver(
				(entries, self) => {
					for (const entry of entries) {
						const id = (entry.target as HTMLElement).id;
						if (!entry.isIntersecting || enteredSections.has(id)) continue;
						enteredSections.add(id);
						self.unobserve(entry.target);
						const seconds = ((performance.now() - t0) / 1000).toFixed(1);
						logEvent("DEBUG", `section.enter  #${id}  visible after ${seconds}s`);
					}
				},
				{ threshold: 0.15, rootMargin: `0px 0px -${terminalHeight}px 0px` },
			);
			for (const id of SECTION_IDS) {
				const element = document.getElementById(id);
				if (element && !enteredSections.has(id)) observer.observe(element);
			}
		};
		observeSections();
		const desktop = window.matchMedia("(min-width: 768px)");
		desktop.addEventListener("change", observeSections);

		// Troca de idioma.
		let previous = baseLanguage(i18n.language);
		const onLanguageChanged = (code: string) => {
			const next = baseLanguage(code);
			if (next === previous) return;
			const keys = countKeys(i18n.getResourceBundle(next, "translation"));
			logEvent("INFO", `i18n.switch  ${previous}→${next}  ${keys} keys`);
			previous = next;
		};
		i18n.on("languageChanged", onLanguageChanged);

		// Download do CV: os links do hero têm o atributo `download`.
		const onClick = (event: MouseEvent) => {
			const link = (event.target as Element | null)?.closest(
				"a[download]",
			) as HTMLAnchorElement | null | undefined;
			if (!link || !/cv_/.test(link.href)) return;
			const kind = /cv_(dados|data)/.test(link.href) ? "data" : "dev";
			logEvent("INFO", `download  cv.pdf (${kind})`);
		};
		document.addEventListener("click", onClick, true);

		return () => {
			observer?.disconnect();
			desktop.removeEventListener("change", observeSections);
			i18n.off("languageChanged", onLanguageChanged);
			document.removeEventListener("click", onClick, true);
		};
	}, []);
}
