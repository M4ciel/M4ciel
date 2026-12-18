import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/shared/lib";

const GAP = 24;
const DOT = 1;
/** Alcance do brilho em volta do cursor (px). */
const RADIUS = 140;

/**
 * Grade de pontos do hero, que acende em lima ao redor do cursor. Só desenha
 * quando algo muda (tamanho ou movimento do ponteiro; no máximo um quadro por
 * evento, sem loop). No toque e com movimento reduzido fica estática.
 */
export function DotGrid() {
	const ref = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		const canvas = ref.current;
		const host = canvas?.parentElement;
		const context = canvas?.getContext("2d");
		if (!canvas || !host || !context) return;

		let pointer: { x: number; y: number } | null = null;
		let frame = 0;
		let visible = true;

		const draw = () => {
			frame = 0;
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
					const distance = pointer ? Math.hypot(x - pointer.x, y - pointer.y) : RADIUS;
					const glow = Math.max(0, 1 - distance / RADIUS);
					context.globalAlpha = 1;
					context.fillStyle = idle;
					context.fillRect(x - DOT, y - DOT, DOT * 2, DOT * 2);
					if (glow > 0) {
						context.globalAlpha = glow;
						context.fillStyle = lit;
						context.fillRect(x - DOT, y - DOT, DOT * 2, DOT * 2);
					}
				}
			}
			canvas.dataset.draws = String(Number(canvas.dataset.draws ?? 0) + 1);
		};
		const schedule = () => {
			if (visible) frame ||= requestAnimationFrame(draw);
		};

		const onMove = (event: PointerEvent) => {
			if (event.pointerType === "touch" || prefersReducedMotion()) return;
			const box = canvas.getBoundingClientRect();
			pointer = { x: event.clientX - box.left, y: event.clientY - box.top };
			schedule();
		};
		const onLeave = () => {
			if (!pointer) return;
			pointer = null;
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
