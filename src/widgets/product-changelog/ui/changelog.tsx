import { useEffect, useRef, useState, type FocusEvent } from "react";
import { useTranslation } from "react-i18next";
import { useExperience, type ExperienceItem } from "@/entities/experience";
import { useMediaQuery, useMotion, useScrollProgress } from "@/shared/lib";
import { ReleaseNotes } from "./release-notes";
import "./changelog.css";

/** A versão do topo; a numeração é só estética. */
const LATEST = 8;
/** Passo de scroll por versão no modo horizontal. */
const STEP_SVH = 45;

/**
 * Uma "versão" por experiência, da mais recente para a mais antiga: descrição,
 * resultados e stack no cartão, o resto nas notas da versão. Só vira faixa
 * horizontal quando há largura E altura para o cartão inteiro (e movimento);
 * senão é uma lista vertical. A ordem de leitura é a mesma nos dois casos.
 */
export function Changelog() {
	const { t } = useTranslation();
	const { items, formatPeriod } = useExperience();
	const motion = useMotion();
	const roomy = useMediaQuery("(min-width: 1024px) and (min-height: 720px)");
	const pinned = motion && roomy;
	const ref = useRef<HTMLElement>(null);
	const track = useRef<HTMLOListElement>(null);
	const [open, setOpen] = useState<{ item: ExperienceItem; version: string } | null>(null);

	useScrollProgress(
		ref,
		(progress) => {
			const list = track.current;
			if (!list) return;
			const distance = Math.max(0, list.scrollWidth - document.documentElement.clientWidth);
			list.style.transform = `translate3d(${(-distance * progress).toFixed(1)}px, 0, 0)`;
			list.parentElement?.style.setProperty("--progress", progress.toFixed(4));
		},
		pinned,
	);
	useEffect(() => {
		if (!pinned && track.current) track.current.style.transform = "";
	}, [pinned]);

	// na faixa horizontal, o foco por teclado leva a página até o cartão focado
	const reveal = (event: FocusEvent, index: number) => {
		const section = ref.current;
		if (!pinned || !section || !event.target.matches(":focus-visible")) return;
		const top = section.getBoundingClientRect().top + window.scrollY;
		const distance = section.offsetHeight - window.innerHeight;
		window.scrollTo({ top: top + (distance * index) / (items.length - 1), behavior: "instant" });
	};

	return (
		<section
			ref={ref}
			id="p-changelog"
			data-product-section
			className="p-changelog"
			data-pinned={pinned}
			style={pinned ? { height: `${items.length * STEP_SVH + 100}svh` } : undefined}
		>
			<div className="p-changelog__view">
				<header className="p-changelog__head">
					<p className="p-kicker">{t("product.changelog.kicker")}</p>
					<h2 className="p-heading">{t("product.changelog.title")}</h2>
					<p className="p-lead">{t("product.changelog.lead")}</p>
				</header>
				<ol ref={track} className="p-releases">
					{items.map((item, index) => {
						const version = `v${LATEST - index}.0`;
						return (
							<li
								key={item.id}
								className="p-release"
								data-latest={index === 0}
								onFocus={(event) => reveal(event, index)}
							>
								<p className="p-release__version">
									{version}
									<span>{item.badge}</span>
								</p>
								<p className="p-release__period">{formatPeriod(item.period)}</p>
								<h3>{item.role}</h3>
								<p className="p-release__company">{item.company}</p>
								<p className="p-release__context">{item.context}</p>
								{item.metrics.length > 0 && (
									<dl className="p-release__metrics">
										{item.metrics.map((metric) => (
											<div key={metric.label}>
												<dt>{metric.label}</dt>
												<dd>{metric.value}</dd>
											</div>
										))}
									</dl>
								)}
								{item.stack.length > 0 && (
									<ul className="p-release__stack">
										{item.stack.map((tech) => (
											<li key={tech}>{tech}</li>
										))}
									</ul>
								)}
								<button type="button" className="p-button p-button--small" onClick={() => setOpen({ item, version })}>
									{t("product.changelog.notes")}
									<span className="sr-only">
										{" "}
										{version} · {item.company}
									</span>
								</button>
							</li>
						);
					})}
				</ol>
				{pinned && <div className="p-changelog__bar" aria-hidden="true" />}
			</div>
			{open && <ReleaseNotes {...open} onClose={() => setOpen(null)} />}
		</section>
	);
}
