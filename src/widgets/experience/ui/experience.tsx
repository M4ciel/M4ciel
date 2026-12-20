import { useTranslation } from "react-i18next";
import { useScrollDraw } from "../model/use-scroll-draw";
import { Commit } from "./commit";
import { useExperience } from "@/entities/experience";
import { cn } from "@/shared/lib";
import { Reveal, SectionHeading } from "@/shared/ui";

/**
 * Experiência como `git log`: linha vertical com nós, a posição atual como
 * `HEAD → main` (aberta) e as anteriores como commits fechados. Coluna única (alinhada à
 * esquerda) em qualquer largura: lê como um log e não disputa espaço com a
 * margem de números de linha.
 */
const Experience = () => {
	const { t } = useTranslation();
	const { items, formatPeriod } = useExperience();
	const lineRef = useScrollDraw<HTMLDivElement>();

	return (
		<section id="experience" className="text-fg relative w-full py-16">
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
										<div>
											<Commit item={item} period={formatPeriod(item.period)} isHead={isHead} />
										</div>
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
