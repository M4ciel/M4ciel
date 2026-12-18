import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useMotion } from "@/shared/lib";
import { Apps } from "@/widgets/product-apps";
import { Changelog } from "@/widgets/product-changelog";
import { ProductContact, ProductFooter } from "@/widgets/product-contact";
import { Benchmarks, Bento, Integrations, Pipeline } from "@/widgets/product-features";
import { ProductHero } from "@/widgets/product-hero";
import { MonitorBar, ProductNav } from "@/widgets/product-shell";
import "./product.css";

/** "Caio v8.0": a versão compilada do site, uma página de produto. */
export function ProductPage() {
	const { t, i18n } = useTranslation();
	const motion = useMotion();

	// título e descrição próprios enquanto o produto está aberto
	useEffect(() => {
		const description = document.querySelector('meta[name="description"]');
		document.title = "Caio v8.0 · Caio Maciel";
		description?.setAttribute("content", i18n.t("product.meta.description"));
		return () => {
			document.title = i18n.t("meta.title");
			description?.setAttribute("content", i18n.t("meta.description"));
		};
	}, [i18n, i18n.language]);

	useEffect(() => {
		const root = document.documentElement;
		// sem terminal aqui: nada deve reservar espaço para ele
		root.style.setProperty("--terminal-h", "0px");
		// foco e âncoras não ficam atrás da navegação nem da barra de baixo
		root.style.scrollPadding = "5rem 0 3rem";
		// rolagem suave só quando pedida: com ela global, o foco por teclado podia ficar fora da tela
		root.style.scrollBehavior = "auto";
		document.getElementById("p-title")?.focus({ preventScroll: true });
		return () => {
			root.style.removeProperty("--terminal-h");
			root.style.scrollPadding = "";
			root.style.scrollBehavior = "";
		};
	}, []);

	return (
		<div className="product" data-motion={motion ? "on" : "off"}>
			{/* botão, não link: um `href="#..."` sairia da rota */}
			<button type="button" className="p-skip" onClick={() => document.getElementById("p-title")?.focus()}>
				{t("product.skip")}
			</button>
			<ProductNav />
			<main>
				<ProductHero />
				<Bento />
				<Pipeline />
				<Benchmarks />
				<Integrations />
				<Changelog />
				<Apps />
				<ProductContact />
			</main>
			<ProductFooter />
			<MonitorBar />
		</div>
	);
}
