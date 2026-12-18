import { useTranslation } from "react-i18next";
import { useTechs, type Tech } from "@/entities/tech";
import { Card, LineNumbers, Reveal, SectionHeading } from "@/shared/ui";
import { TechCaseSheet } from "./tech-case-sheet";

type TechKpi = {
	id: string;
	value: string;
	label: string;
	description: string;
};

const GROUPS: Tech["badge"][] = ["language", "framework", "tool", "cloud"];

/** Tecnologias como as `dependencies` de um manifesto, agrupadas por tipo. */
const Techs = () => {
	const { techs } = useTechs();
	const { t } = useTranslation();
	const kpisTranslation = t("techs.kpis.items", { returnObjects: true }) as
		| TechKpi[]
		| Record<string, TechKpi>;
	const kpis = Array.isArray(kpisTranslation)
		? kpisTranslation
		: Object.values(kpisTranslation ?? {});

	return (
		<section id="techs" className="text-fg relative w-full py-16">
			<LineNumbers count={90} data-testid="techs-line-numbers" />

			<div className="mx-auto w-full max-w-6xl space-y-8 px-6 lg:pl-24">
				<SectionHeading
					number="05"
					label={t("techs.label")}
					title={t("techs.title")}
					description={t("techs.subtitle")}
				>
					<p className="text-fg-muted font-mono text-sm">
						{t("techs.ticker.hint")}
					</p>
				</SectionHeading>

				<div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
					<Reveal>
						<Card className="gap-5 px-5 py-5">
							<p
								aria-hidden="true"
								className="text-fg-muted font-mono text-sm"
							>
								"dependencies": {"{"}
							</p>
							{GROUPS.map((group) => {
								const items = techs.filter(
									(tech) => tech.badge === group,
								);
								if (items.length === 0) return null;
								return (
									<div key={group} className="space-y-2 pl-4">
										<h3 className="text-fg-muted font-mono text-xs font-normal">
											<span aria-hidden="true">
												{"// "}
											</span>
											{t(`techs.groups.${group}`)}
										</h3>
										<ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
											{items.map((tech, index) => (
												<Reveal
													key={tech.name}
													delay={index * 45}
												>
													<li>
														<TechCaseSheet
															tech={tech}
														>
															<button
																type="button"
																data-testid="tech"
																className="border-border bg-glass text-fg hover:border-brand/50 focus-visible:ring-ring flex w-full cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-left font-mono text-xs transition-colors outline-none focus-visible:ring-2 active:translate-y-px"
															>
																{/* fundo claro: alguns logos (TypeScript, Next.js) são escuros */}
																<img
																	src={
																		tech.image
																	}
																	alt=""
																	className="size-6 shrink-0 rounded bg-white/90 object-contain p-0.5"
																/>
																<span className="min-w-0 leading-tight">
																	{tech.name}
																</span>
															</button>
														</TechCaseSheet>
													</li>
												</Reveal>
											))}
										</ul>
									</div>
								);
							})}
							<p
								aria-hidden="true"
								className="text-fg-muted font-mono text-sm"
							>
								{"}"}
							</p>
						</Card>
					</Reveal>

					<div className="space-y-4">
						<Reveal>
							<Card className="flex-row items-center gap-4 px-5 py-5">
								<p className="text-brand-ink font-mono text-5xl font-semibold">
									{t("techs.stats.years")}
								</p>
								<div>
									<p className="label-mono text-fg-muted">
										{t("techs.kpis.lead")}
									</p>
									<p className="text-fg text-base">
										{t("techs.stats.label")}
									</p>
								</div>
							</Card>
						</Reveal>
						{kpis.map((kpi, index) => (
							<Reveal key={kpi.id} delay={(index + 1) * 90}>
								<Card
									data-testid="kpi"
									className="gap-1 px-5 py-4"
								>
									<p className="text-fg font-mono text-2xl font-semibold">
										{kpi.value}
									</p>
									<p className="label-mono text-fg-muted">
										{kpi.label}
									</p>
									<p className="text-fg-muted text-sm">
										{kpi.description}
									</p>
								</Card>
							</Reveal>
						))}
					</div>
				</div>
			</div>
		</section>
	);
};

export default Techs;
