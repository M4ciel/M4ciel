import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/shared/lib";

const GAP = 24;
const DOT = 1;
/** Pontos acesos são um pouco maiores que os apagados, para o realce discreto ser visível. */
const LIT = 1.5;
/** Alcance do brilho em volta do cursor (px) e opacidade no centro. */
const RADIUS = 120;
const PEAK = 0.45;

type Point = { x: number; y: number };

/** Centros da grade dentro de [from, to]. */
function* gridLine(from: number, to: number) {
	for (let v = Math.max(0, Math.ceil((from - GAP / 2) / GAP)) * GAP + GAP / 2; v <= to; v += GAP) yield v;
}

/**
 * Fundo de pontos do site, que acende em lima ao redor do cursor. O canvas é
 * fixo no tamanho do viewport, atrás do conteúdo (`-z-10`: nada acima dele pode
 * ter fundo opaco de página). A grade apagada é desenhada uma vez fora da tela;
 * a cada quadro só a área do cursor é repintada, e sem movimento não há quadros.
 * Com movimento reduzido o realce continua (é resposta direta ao ponteiro, nada
 * se desloca), mas sem transição. No toque fica estática.
 */
export function DotGrid() {
	const ref = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		const canvas = ref.current;
		const context = canvas?.getContext("2d");
		const base = document.createElement("canvas");
		const baseContext = base.getContext("2d");
		if (!canvas || !context || !baseContext) return;

		let target: Point | null = null;
		let current: Point = { x: 0, y: 0 };
		let strength = 0;
		let frame = 0;
		/** Área acesa no quadro anterior, em px do canvas: [x, y, largura, altura]. */
		let dirty: [number, number, number, number] | null = null;
		let lit = "";

		const count = (name: "draws" | "builds") => {
			canvas.dataset[name] = String(Number(canvas.dataset[name] ?? 0) + 1);
		};

		/** (Re)desenha a grade apagada quando o tamanho ou a densidade mudam. */
		const build = (ratio: number) => {
			const { clientWidth: width, clientHeight: height } = canvas;
			const pixels = [Math.round(width * ratio), Math.round(height * ratio)];
			if (canvas.width === pixels[0] && canvas.height === pixels[1]) return;
			[canvas.width, canvas.height] = [base.width, base.height] = pixels;
			const style = getComputedStyle(canvas);
			lit = style.getPropertyValue("--brand").trim();
			baseContext.setTransform(ratio, 0, 0, ratio, 0, 0);
			baseContext.fillStyle = style.getPropertyValue("--border").trim();
			for (const x of gridLine(0, width)) {
				for (const y of gridLine(0, height)) baseContext.fillRect(x - DOT, y - DOT, DOT * 2, DOT * 2);
			}
			context.setTransform(1, 0, 0, 1, 0, 0);
			context.drawImage(base, 0, 0);
			dirty = null;
			count("builds");
		};

		const draw = () => {
			const ratio = window.devicePixelRatio || 1;
			build(ratio);
			context.setTransform(1, 0, 0, 1, 0, 0);
			context.globalAlpha = 1;
			if (dirty) {
				context.clearRect(...dirty);
				context.drawImage(base, ...dirty, ...dirty);
				dirty = null;
			}
			if (strength > 0) {
				const reach = RADIUS + LIT;
				const left = Math.max(0, Math.floor((current.x - reach) * ratio));
				const top = Math.max(0, Math.floor((current.y - reach) * ratio));
				const right = Math.min(canvas.width, Math.ceil((current.x + reach) * ratio));
				const bottom = Math.min(canvas.height, Math.ceil((current.y + reach) * ratio));
				if (right > left && bottom > top) dirty = [left, top, right - left, bottom - top];
				context.setTransform(ratio, 0, 0, ratio, 0, 0);
				context.fillStyle = lit;
				for (const x of gridLine(current.x - RADIUS, current.x + RADIUS)) {
					for (const y of gridLine(current.y - RADIUS, current.y + RADIUS)) {
						const glow = 1 - Math.hypot(x - current.x, y - current.y) / RADIUS;
						if (glow <= 0) continue;
						context.globalAlpha = glow * strength * PEAK;
						context.fillRect(x - LIT, y - LIT, LIT * 2, LIT * 2);
					}
				}
			}
			count("draws");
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
			frame ||= requestAnimationFrame(step);
		};

		// coordenadas do viewport, as mesmas do canvas fixo: o scroll não muda nada
		const onMove = (event: PointerEvent) => {
			if (event.pointerType === "touch") return;
			target = { x: event.clientX, y: event.clientY };
			// entrando na página o brilho nasce no lugar, sem vir de outro ponto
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
		const root = document.documentElement;
		window.addEventListener("pointermove", onMove, { passive: true });
		root.addEventListener("pointerleave", onLeave);
		return () => {
			cancelAnimationFrame(frame);
			resize.disconnect();
			window.removeEventListener("pointermove", onMove);
			root.removeEventListener("pointerleave", onLeave);
		};
	}, []);

	return (
		<canvas
			ref={ref}
			aria-hidden="true"
			data-testid="dot-grid"
			className="pointer-events-none fixed inset-0 -z-10 h-full w-full"
		/>
	);
}
