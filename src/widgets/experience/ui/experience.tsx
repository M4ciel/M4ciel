import { useTranslation } from "react-i18next";
import { shortHash, useExperience } from "@/entities/experience";
import { cn } from "@/shared/lib";
import { Badge, Card, LineNumbers } from "@/shared/ui";

/**
 * Experiência como `git log`: linha vertical com nós, a posição atual como
 * `HEAD → main` e as anteriores como commits. Coluna única (alinhada à
 * esquerda) em qualquer largura: lê como um log e não disputa espaço com a
 * margem de números de linha.
 */
const Experience = () => {
	const { t } = useTranslation();
	const { items, formatPeriod } = useExperience();

	return (
		<section id="experience" className="relative w-full py-16 text-fg">
			<LineNumbers count={160} data-testid="experience-line-numbers" />

			<div className="mx-auto w-full max-w-6xl space-y-8 px-6 lg:pl-24">
				<header className="reveal space-y-4">
					<div className="flex items-center gap-3 font-mono text-xs">
						<span aria-hidden="true" className="text-fg-muted">
							03
						</span>
						<span aria-hidden="true" className="h-px w-12 bg-border-strong" />
						<span className="text-brand-ink">
							<span aria-hidden="true">{"// "}</span>
							{t("experience.label")}
						</span>
					</div>
					<h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
						{t("experience.title")}
					</h2>
					<p className="max-w-3xl text-base text-fg-muted md:text-lg">
						{t("experience.subtitle")}
					</p>
					<p aria-hidden="true" className="font-mono text-sm text-fg-muted">
						<span className="text-brand-ink">$</span> git log --oneline --graph
					</p>
				</header>

				<ol className="relative max-w-4xl space-y-4 before:absolute before:top-3 before:bottom-3 before:left-[5px] before:w-px before:bg-border-strong">
					{items.map((item) => {
						const isHead = item.period.end === null;
						return (
							<li key={item.id} className="relative pl-8">
								{/* nó do commit na linha vertical */}
								<span
									aria-hidden="true"
									className={cn(
										"absolute top-6 left-0 size-[11px] rounded-full border-2",
										isHead ? "border-brand bg-brand" : "border-border-strong bg-bg",
									)}
								/>
								<Card
									className={cn(
										"reveal gap-3 px-5 py-5 transition-colors hover:border-brand/40",
										isHead && "border-brand/60",
									)}
								>
									<div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-fg-muted">
										<span aria-hidden="true" data-testid="exp-hash" className="text-brand-ink">
											{shortHash(item.id)}
										</span>
										{isHead && (
											<span
												aria-hidden="true"
												className="rounded border border-brand/50 px-1.5 py-0.5 text-brand-ink"
											>
												HEAD → main
											</span>
										)}
										<span>{formatPeriod(item.period)}</span>
										<span>· {item.location}</span>
										<Badge variant="secondary">{item.badge}</Badge>
									</div>

									<h3 className="text-lg font-semibold tracking-tight md:text-xl">
										<span aria-hidden="true" className="font-mono text-fg-muted">
											feat:{" "}
										</span>
										{item.role} — {item.company}
									</h3>

									<p className="text-sm text-fg-muted md:text-base">{item.context}</p>

									<ul className="space-y-1.5 text-sm text-fg">
										{item.achievements.map((achievement) => (
											<li
												key={`${item.id}-${achievement}`}
												className="flex items-start gap-2.5"
											>
												<span
													aria-hidden="true"
													className="mt-2 size-1 shrink-0 rounded-full bg-brand"
												/>
												<span>{achievement}</span>
											</li>
										))}
									</ul>

									{item.metrics.length > 0 && (
										<div
											data-testid="exp-metrics"
											className="grid grid-cols-3 gap-2 pt-1 sm:gap-3"
										>
											{item.metrics.map((metric) => (
												<div
													key={`${item.id}-${metric.label}`}
													className="rounded-lg border border-border bg-glass px-2.5 py-2 sm:px-3"
												>
													<p className="font-mono text-base font-semibold [overflow-wrap:anywhere] text-fg sm:text-lg">
														{metric.value}
													</p>
													<p className="font-mono text-[11px] leading-snug text-fg-muted sm:text-xs">{metric.label}</p>
												</div>
											))}
										</div>
									)}

									{item.stack.length > 0 && (
										<ul data-testid="exp-stack" className="flex flex-wrap gap-2 pt-1">
											{item.stack.map((tech) => (
												<li key={`${item.id}-${tech}`}>
													<Badge variant="outline">{tech}</Badge>
												</li>
											))}
										</ul>
									)}
								</Card>
							</li>
						);
					})}
				</ol>
			</div>
		</section>
	);
};

export default Experience;
