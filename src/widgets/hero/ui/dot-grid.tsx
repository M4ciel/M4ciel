import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/shared/lib";

const GAP = 24;
const DOT = 1;
/** Pontos acesos são um pouco maiores que os apagados, para o realce discreto ser visível. */
const LIT = 1.5;
/** Alcance do brilho em volta do cursor (px) e opacidade no centro. */
const RADIUS = 120;
const PEAK = 0.45;

/**
 * Grade de pontos do hero, que acende em lima ao redor do cursor. Só desenha
 * quando algo muda: o brilho persegue o ponteiro por alguns quadros e para.
 * Com movimento reduzido o realce continua (é resposta direta ao ponteiro, nada
 * se desloca), mas sem transição. No toque fica estática.
 */
export function DotGrid() {
	const ref = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		const canvas = ref.current;
		const host = canvas?.parentElement;
		const context = canvas?.getContext("2d");
		if (!canvas || !host || !context) return;

		let target: { x: number; y: number } | null = null;
		let current = { x: 0, y: 0 };
		let strength = 0;
		let frame = 0;
		let visible = true;

		const draw = () => {
			const { clientWidth: width, clientHeight: height } = canvas;
			const ratio = window.devicePixelRatio || 1;
			if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
				canvas.width = Math.round(width * ratio);
				canvas.height = Math.round(height * ratio);
			}
			context.setTransform(ratio, 0, 0, ratio, 0, 0);
			context.clearRect(0, 0, width, height);

			const style = getComputedStyle(canvas);
			const idle = style.getPropertyValue("--border").trim();
			const lit = style.getPropertyValue("--brand").trim();
			for (let x = GAP / 2; x < width; x += GAP) {
				for (let y = GAP / 2; y < height; y += GAP) {
					const distance = Math.hypot(x - current.x, y - current.y);
					const glow = Math.max(0, 1 - distance / RADIUS) * strength * PEAK;
					context.globalAlpha = 1;
					context.fillStyle = idle;
					context.fillRect(x - DOT, y - DOT, DOT * 2, DOT * 2);
					if (glow > 0) {
						context.globalAlpha = glow;
						context.fillStyle = lit;
						context.fillRect(x - LIT, y - LIT, LIT * 2, LIT * 2);
					}
				}
			}
			canvas.dataset.draws = String(Number(canvas.dataset.draws ?? 0) + 1);
		};
		// um passo da transição; só pede outro quadro enquanto não chegou ao destino
		const step = () => {
			frame = 0;
			const goal = target ? 1 : 0;
			const instant = prefersReducedMotion();
			strength += (goal - strength) * (instant ? 1 : 0.2);
			if (target) {
				const ease = instant ? 1 : 0.35;
				current = {
					x: current.x + (target.x - current.x) * ease,
					y: current.y + (target.y - current.y) * ease,
				};
			}
			const settled =
				Math.abs(goal - strength) < 0.02 &&
				(!target || Math.hypot(target.x - current.x, target.y - current.y) < 0.5);
			if (settled) {
				strength = goal;
				if (target) current = target;
			}
			draw();
			if (!settled) schedule();
		};
		const schedule = () => {
			if (visible) frame ||= requestAnimationFrame(step);
		};

		const onMove = (event: PointerEvent) => {
			if (event.pointerType === "touch") return;
			const box = canvas.getBoundingClientRect();
			target = { x: event.clientX - box.left, y: event.clientY - box.top };
			// entrando no hero o brilho nasce no lugar, sem vir de outro ponto
			if (strength === 0) current = target;
			schedule();
		};
		const onLeave = () => {
			if (!target) return;
			target = null;
			schedule();
		};

		const resize = new ResizeObserver(schedule);
		resize.observe(canvas);
		const intersection = new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting;
			if (visible) schedule();
		});
		intersection.observe(canvas);
		host.addEventListener("pointermove", onMove);
		host.addEventListener("pointerleave", onLeave);
		return () => {
			cancelAnimationFrame(frame);
			resize.disconnect();
			intersection.disconnect();
			host.removeEventListener("pointermove", onMove);
			host.removeEventListener("pointerleave", onLeave);
		};
	}, []);

	return (
		<canvas
			ref={ref}
			aria-hidden="true"
			data-testid="dot-grid"
			className="pointer-events-none absolute inset-0 h-full w-full"
		/>
	);
}
