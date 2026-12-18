import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
	isMotionOn,
	isProductHash,
	onRunRequest,
	openProduct,
	setMotion,
} from "@/shared/lib";
import { runBuild } from "./run-build";

export type ProductView = "editor" | "entering" | "product" | "leaving";

/** Liga a rota `#/run` (e o botão Run) ao que está na tela. */
export function useProductView(loadPage: () => Promise<unknown>) {
	const queryClient = useQueryClient();
	const [view, setView] = useState<ProductView>(() => (isProductHash() ? "product" : "editor"));
	const layerRef = useRef<HTMLDivElement>(null);
	const editorScroll = useRef(0);
	const previous = useRef(view);
	const building = useRef(false);

	useEffect(() => {
		const onRoute = () => {
			const wants = isProductHash();
			setView((current) => {
				if (wants && (current === "editor" || current === "leaving")) {
					if (current === "editor") editorScroll.current = window.scrollY;
					return isMotionOn() ? "entering" : "product";
				}
				if (!wants && (current === "product" || current === "entering")) {
					return isMotionOn() ? "leaving" : "editor";
				}
				return current;
			});
		};
		window.addEventListener("hashchange", onRoute);
		window.addEventListener("popstate", onRoute);
		return () => {
			window.removeEventListener("hashchange", onRoute);
			window.removeEventListener("popstate", onRoute);
		};
	}, []);

	useEffect(
		() =>
			onRunRequest(async () => {
				if (building.current) return;
				building.current = true;
				// pedido explícito: o clique em Run anima mesmo com movimento reduzido
				setMotion(true);
				document.documentElement.dataset.building = "";
				const ok = await runBuild(loadPage, queryClient);
				delete document.documentElement.dataset.building;
				building.current = false;
				if (ok) openProduct();
				else setMotion(null);
			}),
		[loadPage, queryClient],
	);

	useLayoutEffect(() => {
		const from = previous.current;
		previous.current = view;
		if (from === view) return;
		if (view === "product") window.scrollTo({ top: 0, behavior: "instant" });
		if (view === "leaving") {
			// o produto vira uma camada fixa: mantém o ponto em que a pessoa estava
			if (layerRef.current) layerRef.current.scrollTop = window.scrollY;
			window.scrollTo({ top: editorScroll.current, behavior: "instant" });
		}
		if (view === "editor") {
			setMotion(null);
			window.scrollTo({ top: editorScroll.current, behavior: "instant" });
			document.getElementById("caio-run")?.focus({ preventScroll: true });
		}
	}, [view]);

	const finish = useCallback(
		() => setView((current) => (current === "entering" ? "product" : current === "leaving" ? "editor" : current)),
		[],
	);

	// a página não carregou: tira o `#/run` e volta direto ao editor, sem transição
	const abort = useCallback(() => {
		window.history.replaceState(null, "", window.location.pathname + window.location.search);
		setMotion(null);
		setView("editor");
	}, []);

	return { view, layerRef, finish, abort };
}
