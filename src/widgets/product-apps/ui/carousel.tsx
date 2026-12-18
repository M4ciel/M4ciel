import { useEffect, useState, type KeyboardEvent, type PointerEvent, useRef } from "react";
import { useTranslation } from "react-i18next";
import type { Repo } from "@/entities/project";
import { useInView } from "@/shared/lib";
import { AppCard } from "./app-card";

const CARD_PX = 320;
const AUTO_MS = 3500;
const SWIPE_PX = 50;

/**
 * Carrossel em anel 3D. Só os cartões da frente são alcançáveis (os demais ficam
 * `inert`); gira sozinho quando visível, com botão de pausa, e para sob o mouse
 * ou com foco dentro.
 */
export function Carousel({ repos }: { repos: Repo[] }) {
	const { t } = useTranslation();
	const count = repos.length;
	const [turn, setTurn] = useState(0);
	const [paused, setPaused] = useState(false);
	const [held, setHeld] = useState(false);
	const { ref, inView } = useInView<HTMLDivElement>();
	const dragStart = useRef<number | null>(null);
	const running = inView && !paused && !held && count > 1;

	useEffect(() => {
		if (!running) return;
		const timer = setInterval(() => setTurn((value) => value + 1), AUTO_MS);
		return () => clearInterval(timer);
	}, [running]);

	const active = ((turn % count) + count) % count;
	const step = 360 / count;
	const radius = count > 2 ? Math.round((CARD_PX / 2 + 12) / Math.tan(Math.PI / count)) : CARD_PX;
	const move = (delta: number) => setTurn((value) => value + delta);

	const onKeyDown = (event: KeyboardEvent) => {
		if (event.key === "ArrowRight") move(1);
		else if (event.key === "ArrowLeft") move(-1);
	};
	const onPointerUp = (event: PointerEvent) => {
		if (dragStart.current === null) return;
		const distance = event.clientX - dragStart.current;
		dragStart.current = null;
		if (Math.abs(distance) > SWIPE_PX) move(distance < 0 ? 1 : -1);
	};

	return (
		<div
			ref={ref}
			className="p-carousel"
			onMouseEnter={() => setHeld(true)}
			onMouseLeave={() => setHeld(false)}
			onFocus={() => setHeld(true)}
			onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setHeld(false)}
			onKeyDown={onKeyDown}
		>
			<div
				className="p-carousel__stage"
				onPointerDown={(event) => (dragStart.current = event.clientX)}
				onPointerUp={onPointerUp}
			>
				<ul className="p-carousel__ring" style={{ transform: `translateZ(${-radius}px) rotateY(${-turn * step}deg)` }}>
					{repos.map((repo, index) => {
						const offset = Math.min((index - active + count) % count, (active - index + count) % count);
						return (
							<li
								key={repo.id}
								inert={offset > 1}
								data-offset={Math.min(offset, 3)}
								style={{ transform: `rotateY(${index * step}deg) translateZ(${radius}px)` }}
							>
								<AppCard repo={repo} />
							</li>
						);
					})}
				</ul>
			</div>
			<div className="p-carousel__controls">
				<button type="button" className="p-button p-button--small" onClick={() => move(-1)} aria-label={t("product.apps.previous")}>
					←
				</button>
				<span data-testid="carousel-position" aria-live={held ? "polite" : "off"}>
					{active + 1} / {count}
				</span>
				<button type="button" className="p-button p-button--small" onClick={() => move(1)} aria-label={t("product.apps.next")}>
					→
				</button>
				<button type="button" className="p-button p-button--small" onClick={() => setPaused((value) => !value)}>
					{t(paused ? "product.apps.play" : "product.apps.pause")}
				</button>
			</div>
		</div>
	);
}
