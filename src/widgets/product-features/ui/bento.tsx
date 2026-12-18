import type { PointerEvent } from "react";
import { useTranslation } from "react-i18next";
import { useInView } from "@/shared/lib";
import "./product-features.css";

type Feature = { id: string; title: string; description: string; tags: string[] };

/** O brilho segue o cursor dentro de cada cartão. */
const glow = (event: PointerEvent<HTMLElement>) => {
	const box = event.currentTarget.getBoundingClientRect();
	event.currentTarget.style.setProperty("--mx", `${event.clientX - box.left}px`);
	event.currentTarget.style.setProperty("--my", `${event.clientY - box.top}px`);
};

export function Bento() {
	const { t } = useTranslation();
	const items = t("product.features.items", { returnObjects: true }) as Feature[];
	const { ref, inView } = useInView<HTMLDivElement>(true);

	return (
		<section id="p-features" data-product-section className="p-section">
			<p className="p-kicker">{t("product.features.kicker")}</p>
			<h2 className="p-heading">{t("product.features.title")}</h2>
			<div ref={ref} className="p-bento" data-shown={inView}>
				{items.map((item, index) => (
					<article
						key={item.id}
						className={`p-card p-card--${item.id}`}
						style={{ transitionDelay: `${index * 80}ms` }}
						onPointerMove={glow}
					>
						<h3>{item.title}</h3>
						<p>{item.description}</p>
						<ul>
							{item.tags.map((tag) => (
								<li key={tag}>{tag}</li>
							))}
						</ul>
					</article>
				))}
			</div>
		</section>
	);
}
