import { lazy, Suspense } from "react";
import { HomePage } from "@/pages/home";
import { DotGrid } from "@/shared/ui";
import { DebugTerminal } from "@/widgets/debug-terminal";
import { Navbar } from "@/widgets/navbar";
import { RunTransition } from "@/widgets/run-transition";
import { useProductView } from "./model/use-product-view";

/** A versão produto é um chunk separado: só baixa no Run ou em `#/run`. */
const loadProduct = () => import("@/pages/product");
const ProductPage = lazy(() => loadProduct().then((module) => ({ default: module.ProductPage })));

function App() {
	const { view, layerRef, finish } = useProductView(loadProduct);
	const transition = view === "entering" || view === "leaving";

	return (
		<>
			{view !== "product" && (
				<>
					<Navbar />
					{/* fundo de pontos atrás de tudo: por isso o <main> não tem cor própria (vem do :root) */}
					<DotGrid />
					{/* pb: reserva o espaço do terminal fixo para o rodapé não ficar atrás dele */}
					<main className="min-h-screen pb-[var(--terminal-h)] text-fg">
						<HomePage />
					</main>
					<DebugTerminal />
				</>
			)}
			{view !== "editor" && (
				// mesma árvore durante e depois da transição: o produto não remonta
				<div ref={layerRef} className={transition ? "fixed inset-0 z-[70] overflow-hidden" : undefined}>
					<Suspense fallback={null}>
						<ProductPage />
					</Suspense>
				</div>
			)}
			{transition && <RunTransition layer={layerRef} direction={view} onDone={finish} />}
		</>
	);
}

export default App;
