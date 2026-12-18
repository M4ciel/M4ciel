import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useProjects } from "@/entities/project";
import { useMediaQuery, useMotion } from "@/shared/lib";
import { AppCard } from "./app-card";
import { Carousel } from "./carousel";
import "./apps.css";

/** Os projetos do GitHub como "apps": anel 3D, ou faixa deslizante no celular/sem movimento. */
export function Apps() {
	const { t } = useTranslation();
	const { repos, isLoading, isError, refetch } = useProjects();
	const motion = useMotion();
	const wide = useMediaQuery("(min-width: 768px)");
	const [showAll, setShowAll] = useState(false);

	return (
		<section id="p-apps" data-product-section className="p-section p-apps">
			<p className="p-kicker">{t("product.apps.kicker")}</p>
			<h2 className="p-heading">{t("product.apps.title")}</h2>
			{isError ? (
				<div className="p-apps__state" role="alert">
					<h3>{t("projects.state.error.title")}</h3>
					<p>{t("projects.state.error.description")}</p>
					<button type="button" className="p-button" onClick={() => void refetch()}>
						{t("projects.state.error.retry")}
					</button>
				</div>
			) : isLoading ? (
				<div className="p-apps__state" role="status">
					<span className="p-apps__spinner" aria-hidden="true" />
					<p>{t("projects.state.loading")}</p>
				</div>
			) : repos.length === 0 ? (
				<div className="p-apps__state">
					<h3>{t("projects.state.empty")}</h3>
					<p>{t("projects.state.emptyDescription")}</p>
				</div>
			) : showAll ? (
				<ul id="p-apps-list" className="p-apps__grid">
					{repos.map((repo) => (
						<li key={repo.id}>
							<AppCard repo={repo} />
						</li>
					))}
				</ul>
			) : motion && wide ? (
				<Carousel repos={repos} />
			) : (
				<ul className="p-apps__strip" tabIndex={0} aria-label={t("product.apps.title")}>
					{repos.map((repo) => (
						<li key={repo.id}>
							<AppCard repo={repo} />
						</li>
					))}
				</ul>
			)}
			{!isError && !isLoading && repos.length > 0 && (
				<button
					type="button"
					className="p-button p-apps__all"
					aria-expanded={showAll}
					onClick={() => setShowAll((value) => !value)}
				>
					{showAll ? t("product.apps.less") : t("product.apps.all", { count: repos.length })}
				</button>
			)}
		</section>
	);
}
