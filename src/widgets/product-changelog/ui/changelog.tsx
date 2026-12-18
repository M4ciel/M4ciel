import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useExperience } from "@/entities/experience";
import { useMediaQuery, useMotion, useScrollProgress } from "@/shared/lib";
import "./changelog.css";

/** A versão do topo; a numeração é só estética. */
const LATEST = 8;

/**
 * Uma "versão" por experiência, da mais recente para a mais antiga. Em telas
 * largas com movimento o scroll vertical arrasta a faixa para o lado; senão é
 * uma lista vertical. A ordem de leitura é a mesma nos dois casos.
 */
export function Changelog() {
	const { t } = useTranslation();
	const { items, formatPeriod } = useExperience();
	const motion = useMotion();
	const wide = useMediaQuery("(min-width: 1024px)");
	const pinned = motion && wide;
	const ref = useRef<HTMLElement>(null);
	const track = useRef<HTMLOListElement>(null);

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

	return (
		<section
			ref={ref}
			id="p-changelog"
			data-product-section
			className="p-changelog"
			data-pinned={pinned}
			style={pinned ? { height: `${items.length * 55}svh` } : undefined}
		>
			<div className="p-changelog__view">
				<header className="p-changelog__head">
					<p className="p-kicker">{t("product.changelog.kicker")}</p>
					<h2 className="p-heading">{t("product.changelog.title")}</h2>
					<p className="p-lead">{t("product.changelog.lead")}</p>
				</header>
				<ol ref={track} className="p-releases">
					{items.map((item, index) => (
						<li key={item.id} className="p-release" data-latest={index === 0}>
							<p className="p-release__version">v{LATEST - index}.0</p>
							<p className="p-release__period">{formatPeriod(item.period)}</p>
							<h3>{item.role}</h3>
							<p className="p-release__company">{item.company}</p>
							<p>{item.context}</p>
							<ul>
								{item.stack.map((tech) => (
									<li key={tech}>{tech}</li>
								))}
							</ul>
						</li>
					))}
				</ol>
				{pinned && <div className="p-changelog__bar" aria-hidden="true" />}
			</div>
		</section>
	);
}
