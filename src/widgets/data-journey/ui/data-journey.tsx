import { useTranslation } from "react-i18next";
import { Badge, Card, LineNumbers, Reveal, SectionHeading } from "@/shared/ui";
import "./data-journey.css";

type StageBlock = {
	id: string;
	title: string;
	description: string;
	signal: string;
	badge: string;
};

type ToolCard = {
	id: string;
	title: string;
	role: string;
	pillar: string;
	description: string;
	outcome: string;
	tags: string[];
};

const shapeArray = <T,>(value: T[] | Record<string, T> | undefined) => {
	if (!value) return [];
	return Array.isArray(value) ? value : Object.values(value);
};

/** Pipeline de dados como um script SQL: etapas em sequência e ferramentas. */
const DataJourney = () => {
	const { t } = useTranslation();
	const legend = t("dataJourney.legend", { returnObjects: true }) as {
		title: string;
		hint: string;
	};
	const stages = shapeArray<StageBlock>(
		t("dataJourney.stages", { returnObjects: true }) as StageBlock[],
	);
	const tools = shapeArray<ToolCard>(
		t("dataJourney.tools", { returnObjects: true }) as ToolCard[],
	);

	return (
		<section id="data-journey" className="text-fg relative w-full py-16">
			<LineNumbers count={120} data-testid="journey-line-numbers" />

			<div className="mx-auto w-full max-w-6xl space-y-8 px-6 lg:pl-24">
				<SectionHeading
					number="04"
					label={t("dataJourney.label")}
					title={t("dataJourney.title")}
					description={t("dataJourney.subtitle")}
				>
					<div className="flex flex-wrap items-center gap-3">
						<Badge>{t("dataJourney.kicker")}</Badge>
						<p className="text-fg-muted font-mono text-xs">
							{legend.title} · {legend.hint}
						</p>
					</div>
					<p
						aria-hidden="true"
						className="text-fg-muted font-mono text-sm"
					>
						<span className="text-brand-ink">SELECT</span> *{" "}
						<span className="text-brand-ink">FROM</span> journey{" "}
						<span className="text-brand-ink">ORDER BY</span> stage;
					</p>
				</SectionHeading>

				<ol className="grid gap-8 lg:grid-cols-3 lg:gap-4">
					{stages.map((stage, index) => (
						<li
							key={stage.id}
							data-testid="stage"
							className="journey-stage relative"
						>
							<Reveal>
								<Card className="hover:border-brand/50 h-full gap-3 px-5 py-5 transition-colors">
									<p className="text-fg-muted font-mono text-xs">
										<span
											aria-hidden="true"
											className="text-brand-ink"
										>
											{String(index + 1).padStart(
												2,
												"0",
											)}{" "}
										</span>
										{stage.title}
									</p>
									<h3 className="text-xl font-semibold tracking-tight">
										{stage.badge}
									</h3>
									<p className="text-fg-muted text-sm">
										{stage.description}
									</p>
									<p className="border-brand/30 bg-brand/10 text-brand-ink mt-auto rounded-lg border px-3 py-2 font-mono text-xs">
										{stage.signal}
									</p>
								</Card>
							</Reveal>
							{index < stages.length - 1 && (
								<span
									aria-hidden="true"
									className="journey-connector"
								/>
							)}
						</li>
					))}
				</ol>

				<ul className="grid gap-4 md:grid-cols-2">
					{tools.map((tool) => (
						<li key={tool.id} data-testid="tool">
							<Reveal>
								<Card className="hover:border-brand/40 h-full gap-3 px-5 py-5 transition-colors">
									<div className="flex flex-wrap items-start justify-between gap-2">
										<div>
											<p className="label-mono text-fg-muted">
												{tool.role}
											</p>
											<h3 className="text-xl font-semibold tracking-tight">
												{tool.title}
											</h3>
										</div>
										<Badge
											variant="secondary"
											className="whitespace-normal"
										>
											{tool.pillar}
										</Badge>
									</div>
									<p className="text-fg-muted text-sm">
										{tool.description}
									</p>
									<p className="text-fg text-sm font-medium">
										{tool.outcome}
									</p>
									<ul className="flex flex-wrap gap-2 pt-1">
										{tool.tags.map((tag) => (
											<li key={tag}>
												<Badge variant="outline">
													{tag}
												</Badge>
											</li>
										))}
									</ul>
								</Card>
							</Reveal>
						</li>
					))}
				</ul>
			</div>
		</section>
	);
};

export default DataJourney;
