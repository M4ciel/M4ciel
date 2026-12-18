import { useTranslation } from "react-i18next";
import type { Repo } from "@/entities/project";

export function AppCard({ repo }: { repo: Repo }) {
	const { t } = useTranslation();

	return (
		<article className="p-app">
			<p className="p-app__language">{repo.language || t("projects.languageFallback")}</p>
			<h3>{repo.name}</h3>
			<p className="p-app__description">{repo.description || t("projects.noDescription")}</p>
			<p className="p-app__links">
				<a className="p-button p-button--small" href={repo.html_url} target="_blank" rel="noreferrer">
					{t("projects.links.github")}
					<span className="sr-only"> ({repo.name})</span>
				</a>
				{/* só links web: nada de `javascript:` vindo da API */}
				{/^https?:\/\//i.test(repo.homepage ?? "") && (
					<a className="p-button p-button--small p-button--primary" href={repo.homepage} target="_blank" rel="noreferrer">
						{t("projects.links.website")}
						<span className="sr-only"> ({repo.name})</span>
					</a>
				)}
			</p>
		</article>
	);
}
