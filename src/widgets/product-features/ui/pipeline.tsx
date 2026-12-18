import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useInView, useMediaQuery, useMotion, useScrollProgress } from "@/shared/lib";
import "./product-features.css";

type Stage = { id: string; title: string; description: string; signal: string; badge: string };

/** Desenho do fluxo com a etapa ativa acesa. Decorativo: o texto está ao lado. */
function Demo({ stages, active }: { stages: Stage[]; active: number }) {
	const { ref, inView } = useInView<HTMLDivElement>();

	return (
		<div ref={ref} data-inview={inView} className="p-demo" aria-hidden="true">
			<ol className="p-demo__flow">
				{stages.map((stage, index) => (
					<li key={stage.id} data-state={index === active ? "active" : index < active ? "done" : "idle"}>
						<span>{stage.badge}</span>
						{index < stages.length - 1 && (
							<i>
								<b />
								<b />
								<b />
							</i>
						)}
					</li>
				))}
			</ol>
			{/* a chave refaz a animação de entrada a cada etapa */}
			<p key={active} className="p-demo__signal">
				{stages[active].signal}
			</p>
		</div>
	);
}

/**
 * Em telas largas a seção fica presa e o scroll troca a demonstração ao lado;
 * no celular, tablet ou sem movimento, vira uma lista vertical.
 */
export function Pipeline() {
	const { t } = useTranslation();
	const stages = t("dataJourney.stages", { returnObjects: true }) as Stage[];
	const motion = useMotion();
	const wide = useMediaQuery("(min-width: 1024px)");
	const pinned = motion && wide;
	const ref = useRef<HTMLElement>(null);
	const [active, setActive] = useState(0);
	useScrollProgress(
		ref,
		(progress) => setActive(Math.min(stages.length - 1, Math.floor(progress * stages.length))),
		pinned,
	);

	return (
		<section
			ref={ref}
			id="p-pipeline"
			data-product-section
			className="p-pipeline"
			data-pinned={pinned}
			style={pinned ? { height: `${stages.length * 90 + 40}svh` } : undefined}
		>
			<div className="p-pipeline__view p-section">
				<p className="p-kicker">{t("dataJourney.kicker")}</p>
				<h2 className="p-heading">{t("product.pipeline.title")}</h2>
				<div className="p-pipeline__grid">
					<ol className="p-steps">
						{stages.map((stage, index) => (
							<li key={stage.id} data-active={!pinned || index === active}>
								<h3>{stage.title}</h3>
								<p>{stage.description}</p>
								{!pinned && <Demo stages={stages} active={index} />}
							</li>
						))}
					</ol>
					{pinned && <Demo stages={stages} active={active} />}
				</div>
			</div>
		</section>
	);
}
