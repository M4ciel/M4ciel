import { useTranslation } from "react-i18next";
import { useExperience } from "@/entities/experience";
import { useProjects } from "@/entities/project";
import { useTechs } from "@/entities/tech";
import { isMotionOn } from "@/shared/lib";
import { Counter } from "@/shared/ui";
import { Device } from "./device";
import { Marquee } from "./marquee";
import "./product-hero.css";

export function ProductHero() {
	const { t } = useTranslation();
	const { items } = useExperience();
	const { techs } = useTechs();
	const { repos } = useProjects();
	const words = t("product.hero.title").split(" ");

	const scrollTo = (id: string) =>
		document.getElementById(id)?.scrollIntoView({ behavior: isMotionOn() ? "smooth" : "instant" });

	return (
		<section id="p-home" data-product-section className="p-hero">
			<div className="p-aurora" aria-hidden="true" />
			<div className="p-hero__grid">
				<div>
					<p className="p-badge">
						<span aria-hidden="true" />
						{t("product.hero.badge")}
					</p>
					<h1 id="p-title" tabIndex={-1} className="p-title" aria-label={t("product.hero.title")}>
						{words.map((word, index) => (
							<span key={`${word}-${index}`} aria-hidden="true" style={{ animationDelay: `${0.15 + index * 0.09}s` }}>
								{word}{" "}
							</span>
						))}
					</h1>
					<p className="p-subtitle">{t("product.hero.subtitle")}</p>
					<div className="p-hero__actions">
						<button type="button" className="p-button p-button--primary" onClick={() => scrollTo("p-contact")}>
							{t("product.nav.talk")}
						</button>
						<button type="button" className="p-button" onClick={() => scrollTo("p-features")}>
							{t("product.features.kicker")}
						</button>
					</div>
				</div>
				<Device />
			</div>
			<ul className="p-counters">
				<Counter value={t("techs.stats.years")} label={t("product.counters.years")} />
				<Counter value={String(items.length)} label={t("product.counters.companies")} />
				<Counter value={String(techs.length)} label={t("product.counters.techs")} />
				{repos.length > 0 && <Counter value={String(repos.length)} label={t("product.counters.projects")} />}
			</ul>
			<Marquee />
		</section>
	);
}
