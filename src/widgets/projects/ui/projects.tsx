import { AlertCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ALL_FILTER, useProjects } from "@/entities/project";
import { Button, Card, LineNumbers, SectionHeading, Skeleton } from "@/shared/ui";
import { ProjectCard } from "./project-card";

const Projects = () => {
	const { repos, categories, setFilter, filter, lastUpdatedAt, isLoading, isError, refetch } =
		useProjects();
	const { t, i18n } = useTranslation();
	const filters = [ALL_FILTER, ...categories];

	return (
		<section id="projects" className="relative w-full py-16 text-fg">
			<LineNumbers count={90} data-testid="projects-line-numbers" />

			<div className="mx-auto w-full max-w-6xl space-y-8 px-6 lg:pl-24">
				<SectionHeading
					number="06"
					label={t("projects.label")}
					title={t("projects.title")}
					description={t("projects.subtitle")}
				>
					{/* em erro não há data nem carregamento para anunciar */}
					{!isError && (
						<p className="font-mono text-xs text-fg-muted">
							{lastUpdatedAt
								? t("projects.state.lastUpdated", {
										date: new Date(lastUpdatedAt).toLocaleString(i18n.language),
									})
								: t("projects.state.loading")}
						</p>
					)}
				</SectionHeading>

				<div className="flex flex-wrap gap-2">
					{filters.map((category) => {
						const active = filter === category;
						return (
							<button
								key={category}
								type="button"
								aria-pressed={active}
								data-active={active}
								onClick={() => setFilter(category)}
								className="cursor-pointer rounded-full border border-border px-3 py-1 font-mono text-xs text-fg-muted transition-colors outline-none hover:border-border-strong hover:text-fg focus-visible:ring-2 focus-visible:ring-ring data-[active=true]:border-brand/50 data-[active=true]:bg-brand/10 data-[active=true]:text-brand-ink"
							>
								{category === ALL_FILTER ? t("projects.filters.all") : category}
							</button>
						);
					})}
				</div>

				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{isLoading &&
						Array.from({ length: 6 }, (_, index) => (
							<Card key={index} className="gap-3 px-5 py-5">
								<Skeleton className="h-4 w-24" />
								<Skeleton className="h-6 w-3/4" />
								<Skeleton className="h-4 w-full" />
								<Skeleton className="h-4 w-4/5" />
								<Skeleton className="h-8 w-32" />
							</Card>
						))}

					{isError && (
						<Card className="col-span-full gap-3 border-destructive-ink/40 px-5 py-5">
							<p className="flex items-center gap-2 font-semibold text-destructive-ink">
								<AlertCircle className="size-5" aria-hidden />
								{t("projects.state.error.title")}
							</p>
							<p className="text-sm text-fg-muted">{t("projects.state.error.description")}</p>
							<Button className="w-fit" onClick={() => refetch()}>
								{t("projects.state.error.retry")}
							</Button>
						</Card>
					)}

					{!isLoading && !isError && repos.length === 0 && (
						<Card className="col-span-full gap-1 px-5 py-5">
							<p className="text-lg font-semibold">{t("projects.state.empty")}</p>
							<p className="text-sm text-fg-muted">{t("projects.state.emptyDescription")}</p>
						</Card>
					)}

					{!isLoading &&
						!isError &&
						repos.map((repo) => <ProjectCard key={repo.id} repo={repo} />)}
				</div>
			</div>
		</section>
	);
};

export default Projects;
