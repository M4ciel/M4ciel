import type * as React from "react";
import { ArrowUpRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { Repo } from "@/entities/project";
import { cancelDebouncedLog, logEventDebounced } from "@/shared/lib";
import { Badge, Button, Card } from "@/shared/ui";

export function ProjectCard({
	repo,
	...props
}: { repo: Repo } & React.ComponentProps<"div">) {
	const { t } = useTranslation();
	const stars =
		typeof repo.stargazers_count === "number"
			? `  stars:${repo.stargazers_count}`
			: "";
	const topics = repo.topics?.filter((topic) => topic !== "public") ?? [];

	return (
		<Card
			{...props}
			onMouseEnter={() =>
				logEventDebounced(
					"project.hover",
					repo.name,
					"DEBUG",
					`project.hover  ${repo.name}${stars}`,
				)
			}
			onMouseLeave={() => cancelDebouncedLog("project.hover")}
			className="hover:border-brand/50 h-full gap-3 px-5 py-5 transition-[border-color,translate] hover:-translate-y-0.5"
		>
			<p className="text-fg-muted font-mono text-xs">
				<span aria-hidden="true" className="text-brand-ink">
					{"● "}
				</span>
				{repo.language ?? t("projects.languageFallback")}
			</p>
			<h3 className="font-mono text-lg font-semibold break-words">
				{repo.name}
			</h3>
			<p className="text-fg-muted line-clamp-3 text-sm">
				{repo.description ?? t("projects.noDescription")}
			</p>
			{topics.length > 0 && (
				<ul className="flex flex-wrap gap-2">
					{topics.map((topic) => (
						<li key={topic}>
							<Badge variant="outline">{topic}</Badge>
						</li>
					))}
				</ul>
			)}
			<div className="mt-auto flex flex-wrap gap-2 pt-2">
				<Button asChild variant="secondary" size="sm">
					<a href={repo.html_url} target="_blank" rel="noreferrer">
						{t("projects.links.github")}
						<ArrowUpRight aria-hidden />
					</a>
				</Button>
				{repo.homepage && (
					<Button asChild variant="outline" size="sm">
						<a
							href={repo.homepage}
							target="_blank"
							rel="noreferrer"
						>
							{t("projects.links.website")}
							<ArrowUpRight aria-hidden />
						</a>
					</Button>
				)}
			</div>
		</Card>
	);
}
