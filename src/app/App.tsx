import { lazy, Suspense, useState } from "react";
import { HomePage } from "@/pages/home";
import { DotGrid } from "@/shared/ui";
import { DebugTerminal } from "@/widgets/debug-terminal";
import { Navbar } from "@/widgets/navbar";
import { RunTransition } from "@/widgets/run-transition";
import { useProductView } from "./model/use-product-view";
import { ProductBoundary } from "./ui/product-boundary";

/** A versão produto é um chunk separado: só baixa no Run ou em `#/run`. */
const loadProduct = () => import("@/pages/product");
const createProductPage = () => lazy(() => loadProduct().then((module) => ({ default: module.ProductPage })));

function App() {
	const { view, layerRef, finish, abort } = useProductView(loadProduct);
	// o `lazy` guarda a falha para sempre: depois de um erro é preciso um novo
	const [ProductPage, setProductPage] = useState(createProductPage);
	const transition = view === "entering" || view === "leaving";

	const onProductError = () => {
		setProductPage(createProductPage);
		abort();
	};

	return (
		<>
			{view !== "product" && (
				// inerte durante a transição: nada do editor recebe foco ou clique
				<div inert={transition}>
					<Navbar />
					{/* fundo de pontos atrás de tudo: por isso o <main> não tem cor própria (vem do :root) */}
					<DotGrid />
					{/* pb: reserva o espaço do terminal fixo para o rodapé não ficar atrás dele */}
					<main className="min-h-screen pb-[var(--terminal-h)] text-fg">
						<HomePage />
					</main>
					<DebugTerminal />
				</div>
			)}
			{view !== "editor" && (
				// mesma árvore durante e depois da transição: o produto não remonta
				<div ref={layerRef} className={transition ? "fixed inset-0 z-[70] overflow-hidden" : undefined}>
					<ProductBoundary onError={onProductError}>
						<Suspense fallback={null}>
							<ProductPage />
						</Suspense>
					</ProductBoundary>
				</div>
			)}
			{transition && <RunTransition layer={layerRef} direction={view} onDone={finish} />}
		</>
	);
}

export default App;
