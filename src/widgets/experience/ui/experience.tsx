import { useTranslation } from "react-i18next";
import { useScrollDraw } from "../model/use-scroll-draw";
import { shortHash, useExperience } from "@/entities/experience";
import { cn } from "@/shared/lib";
import { Badge, Card, LineNumbers, Reveal, SectionHeading } from "@/shared/ui";

/**
 * Experiência como `git log`: linha vertical com nós, a posição atual como
 * `HEAD → main` e as anteriores como commits. Coluna única (alinhada à
 * esquerda) em qualquer largura: lê como um log e não disputa espaço com a
 * margem de números de linha.
 */
const Experience = () => {
	const { t } = useTranslation();
	const { items, formatPeriod } = useExperience();
	const lineRef = useScrollDraw<HTMLDivElement>();

	return (
		<section id="experience" className="text-fg relative w-full py-16">
			<LineNumbers count={160} data-testid="experience-line-numbers" />

			<div className="mx-auto w-full max-w-6xl space-y-8 px-6 lg:pl-24">
				<SectionHeading
					number="03"
					label={t("experience.label")}
					title={t("experience.title")}
					description={t("experience.subtitle")}
				>
					<p
						aria-hidden="true"
						className="text-fg-muted font-mono text-sm"
					>
						<span className="text-brand-ink">$</span> git log
						--oneline --graph
					</p>
				</SectionHeading>

				<div ref={lineRef} className="relative max-w-4xl">
					{/* linha do log: cresce conforme a leitura avança */}
					<span
						aria-hidden="true"
						data-testid="log-line"
						className="bg-brand/60 absolute top-3 bottom-3 left-[5px] w-px origin-top [transform:scaleY(var(--draw,1))]"
					/>
					<ol className="space-y-4">
						{items.map((item) => {
							const isHead = item.period.end === null;
							return (
								<li key={item.id} className="relative pl-8">
									{/* nó do commit na linha vertical */}
									<span
										aria-hidden="true"
										className={cn(
											"absolute top-6 left-0 size-[11px] rounded-full border-2",
											isHead
												? "border-brand bg-brand"
												: "border-border-strong bg-bg",
										)}
									/>
									<Reveal>
										<Card
											className={cn(
												"hover:border-brand/40 gap-3 px-5 py-5 transition-colors",
												isHead && "border-brand/60",
											)}
										>
											<div className="text-fg-muted flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs">
												<span
													aria-hidden="true"
													data-testid="exp-hash"
													className="text-brand-ink"
												>
													{shortHash(item.id)}
												</span>
												{isHead && (
													<span
														aria-hidden="true"
														className="border-brand/50 text-brand-ink rounded border px-1.5 py-0.5"
													>
														HEAD → main
													</span>
												)}
												<span>
													{formatPeriod(item.period)}
												</span>
												<span>· {item.location}</span>
												<Badge variant="secondary">
													{item.badge}
												</Badge>
											</div>

											<h3 className="text-lg font-semibold tracking-tight md:text-xl">
												<span
													aria-hidden="true"
													className="text-fg-muted font-mono"
												>
													feat:{" "}
												</span>
												{item.role} — {item.company}
											</h3>

											<p className="text-fg-muted text-sm md:text-base">
												{item.context}
											</p>

											<ul className="text-fg space-y-1.5 text-sm">
												{item.achievements.map(
													(achievement) => (
														<li
															key={`${item.id}-${achievement}`}
															className="flex items-start gap-2.5"
														>
															<span
																aria-hidden="true"
																className="bg-brand mt-2 size-1 shrink-0 rounded-full"
															/>
															<span>
																{achievement}
															</span>
														</li>
													),
												)}
											</ul>

											{item.metrics.length > 0 && (
												<div
													data-testid="exp-metrics"
													className="grid grid-cols-3 gap-2 pt-1 sm:gap-3"
												>
													{item.metrics.map(
														(metric) => (
															<div
																key={`${item.id}-${metric.label}`}
																className="border-border bg-glass rounded-lg border px-2.5 py-2 sm:px-3"
															>
																<p className="text-fg font-mono text-base font-semibold [overflow-wrap:anywhere] sm:text-lg">
																	{
																		metric.value
																	}
																</p>
																<p className="text-fg-muted font-mono text-[11px] leading-snug sm:text-xs">
																	{
																		metric.label
																	}
																</p>
															</div>
														),
													)}
												</div>
											)}

											{item.stack.length > 0 && (
												<ul
													data-testid="exp-stack"
													className="flex flex-wrap gap-2 pt-1"
												>
													{item.stack.map((tech) => (
														<li
															key={`${item.id}-${tech}`}
														>
															<Badge variant="outline">
																{tech}
															</Badge>
														</li>
													))}
												</ul>
											)}
										</Card>
									</Reveal>
								</li>
							);
						})}
					</ol>
				</div>
			</div>
		</section>
	);
};

export default Experience;
