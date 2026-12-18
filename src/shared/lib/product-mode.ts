/**
 * Versão "compilada" do site (`#/run`): rota por hash, pedido de build e
 * preferência de movimento. Vive em `shared` porque o hero pede o build, o app
 * orquestra e os widgets do produto leem o movimento.
 */
import { useSyncExternalStore } from "react";
import { prefersReducedMotion } from "./motion";

export const PRODUCT_HASH = "#/run";
export const isProductHash = (hash = window.location.hash) =>
	hash === PRODUCT_HASH || hash.startsWith(`${PRODUCT_HASH}/`);

const RUN_EVENT = "caio:run";
export const requestRun = () => window.dispatchEvent(new Event(RUN_EVENT));
export function onRunRequest(listener: () => void) {
	window.addEventListener(RUN_EVENT, listener);
	return () => window.removeEventListener(RUN_EVENT, listener);
}

/** `true` se a entrada atual do histórico foi criada pelo Run (dá para voltar). */
let openedByRun = false;

export function openProduct() {
	openedByRun = true;
	window.location.hash = PRODUCT_HASH;
}

/** "Stop": volta ao editor sem sair do site, mesmo para quem entrou direto por `#/run`. */
export function closeProduct() {
	if (openedByRun) {
		openedByRun = false;
		window.history.back();
		return;
	}
	window.history.replaceState(null, "", window.location.pathname + window.location.search);
	window.dispatchEvent(new HashChangeEvent("hashchange"));
}

/** `null` = segue o sistema; `true`/`false` = escolha da pessoa (ou o clique em Run). */
let forced: boolean | null = null;
const listeners = new Set<() => void>();

export const isMotionOn = () => forced ?? !prefersReducedMotion();

export function setMotion(on: boolean | null) {
	forced = on;
	// libera as animações CSS que a regra global de movimento reduzido zera
	document.documentElement.toggleAttribute("data-force-motion", on === true);
	listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
	listeners.add(listener);
	const media = window.matchMedia("(prefers-reduced-motion: reduce)");
	media.addEventListener("change", listener);
	return () => {
		listeners.delete(listener);
		media.removeEventListener("change", listener);
	};
}

export const useMotion = () => useSyncExternalStore(subscribe, isMotionOn, () => true);
