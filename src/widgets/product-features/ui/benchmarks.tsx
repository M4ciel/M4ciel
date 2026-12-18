import { useTranslation } from "react-i18next";
import { useExperience } from "@/entities/experience";
import { Counter } from "@/shared/ui";
import "./product-features.css";

/** Os números de resultado das experiências, cada um com a empresa de onde veio. */
export function Benchmarks() {
	const { t } = useTranslation();
	const { items } = useExperience();
	// só variações medidas (+10%, -10h...); contagens e nomes de stack ficam de fora
	const results = items.flatMap((item) =>
		item.metrics
			.filter((metric) => /^[+-]\d/.test(metric.value))
			.map((metric) => ({ ...metric, company: item.company })),
	);

	return (
		<section id="p-benchmarks" data-product-section className="p-section">
			<p className="p-kicker">{t("product.benchmarks.kicker")}</p>
			<h2 className="p-heading">{t("product.benchmarks.title")}</h2>
			<p className="p-lead">{t("product.benchmarks.lead")}</p>
			<ul className="p-benchmarks">
				{results.map((result) => (
					<Counter
						key={`${result.company}-${result.label}`}
						value={result.value}
						label={`${result.label} · ${result.company}`}
					/>
				))}
			</ul>
		</section>
	);
}
