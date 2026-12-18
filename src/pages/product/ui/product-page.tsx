import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useMotion } from "@/shared/lib";
import { Apps } from "@/widgets/product-apps";
import { Changelog } from "@/widgets/product-changelog";
import { Benchmarks, Bento, Integrations, Pipeline } from "@/widgets/product-features";
import { ProductHero } from "@/widgets/product-hero";
import { MonitorBar, ProductFooter, ProductNav } from "@/widgets/product-shell";
import "./product.css";

/** "Caio v8.0": a versão compilada do site, uma página de produto. */
export function ProductPage() {
	const { i18n } = useTranslation();
	const motion = useMotion();

	useEffect(() => {
		document.title = "Caio v8.0 · Caio Maciel";
		return () => {
			document.title = i18n.t("meta.title");
		};
	}, [i18n, i18n.language]);

	useEffect(() => {
		const root = document.documentElement;
		// sem terminal aqui: nada deve reservar espaço para ele
		root.style.setProperty("--terminal-h", "0px");
		document.getElementById("p-title")?.focus({ preventScroll: true });
		return () => {
			root.style.removeProperty("--terminal-h");
		};
	}, []);

	return (
		<div className="product" data-motion={motion ? "on" : "off"}>
			<ProductNav />
			<main>
				<ProductHero />
				<Bento />
				<Pipeline />
				<Benchmarks />
				<Integrations />
				<Changelog />
				<Apps />
			</main>
			<ProductFooter />
			<MonitorBar />
		</div>
	);
}
