import { useTranslation } from "react-i18next";
import { useExperience } from "@/entities/experience";
import { useTechs, type Tech } from "@/entities/tech";
import { useInView } from "@/shared/lib";
import "./product-features.css";

function Ring({ techs, className }: { techs: Tech[]; className: string }) {
	return (
		<ul className={`p-ring ${className}`}>
			{techs.map((tech, index) => (
				<li key={tech.name} style={{ "--angle": `${(360 / techs.length) * index}deg` } as React.CSSProperties}>
					<span>
						<img src={tech.image} alt="" width={32} height={32} />
						<em>{tech.name}</em>
					</span>
				</li>
			))}
		</ul>
	);
}

/** Nomes usados nas experiências para tecnologias que já estão na órbita. */
const ALIASES: Record<string, string> = { Airflow: "Apache Airflow" };

/** As tecnologias em órbita em volta da "v8.0". */
export function Integrations() {
	const { t } = useTranslation();
	const { techs } = useTechs();
	const { ref, inView } = useInView<HTMLDivElement>();
	const { items } = useExperience();
	const orbiting = new Set(techs.map((tech) => tech.name));
	const also = [...new Set(items.flatMap((item) => item.stack).map((name) => ALIASES[name] ?? name))].filter(
		(name) => !orbiting.has(name),
	);

	return (
		<section id="p-integrations" data-product-section className="p-section p-integrations">
			<p className="p-kicker">{t("product.integrations.kicker")}</p>
			<h2 className="p-heading">{t("product.integrations.title")}</h2>
			<div ref={ref} data-inview={inView} className="p-orbit">
				<span className="p-orbit__core" aria-hidden="true">
					v8.0
				</span>
				<Ring techs={techs.slice(0, 5)} className="p-ring--inner" />
				<Ring techs={techs.slice(5)} className="p-ring--outer" />
			</div>
			<h3 className="p-also__title">{t("product.integrations.also")}</h3>
			<ul className="p-also">
				{also.map((name) => (
					<li key={name}>{name}</li>
				))}
			</ul>
		</section>
	);
}
