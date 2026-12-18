import { useEffect, useRef, type RefObject } from "react";

const DURATION_MS = 1400;
const CYAN = "34, 211, 238";

type Particle = { x: number; y: number; vx: number; vy: number; life: number; size: number };

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/**
 * Uma linha ciano varre a tela de baixo para cima. Na ida ela revela o produto;
 * na volta ela o desmonta e devolve o editor. As partículas saem da linha.
 * Recorte e canvas andam no mesmo quadro; o loop só existe durante a transição.
 */
export function RunTransition({
	layer,
	direction,
	onDone,
}: {
	layer: RefObject<HTMLDivElement | null>;
	direction: "entering" | "leaving";
	onDone: () => void;
}) {
	const ref = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		const canvas = ref.current;
		const context = canvas?.getContext("2d");
		const element = layer.current;
		const entering = direction === "entering";
		const clip = (progress: number) => {
			if (!element) return;
			const rest = `${(100 - progress * 100).toFixed(2)}%`;
			element.style.clipPath = entering ? `inset(${rest} 0 0 0)` : `inset(0 0 ${(progress * 100).toFixed(2)}% 0)`;
		};
		clip(0);
		// rede de segurança: abas em segundo plano não rodam rAF
		const fallback = setTimeout(onDone, DURATION_MS + 600);
		if (!canvas || !context) return () => clearTimeout(fallback);

		const width = window.innerWidth;
		const height = window.innerHeight;
		const ratio = Math.min(2, window.devicePixelRatio || 1);
		canvas.width = width * ratio;
		canvas.height = height * ratio;
		context.setTransform(ratio, 0, 0, ratio, 0, 0);

		const particles: Particle[] = [];
		const perFrame = Math.min(26, Math.round(width / 45));
		let start: number | null = null;
		let frame = 0;

		const step = (now: number) => {
			start ??= now;
			const t = Math.min(1, (now - start) / DURATION_MS);
			const progress = ease(Math.min(1, t / 0.85));
			const line = height * (1 - progress);
			clip(progress);
			context.clearRect(0, 0, width, height);

			if (progress < 1) {
				for (let i = 0; i < perFrame; i++) {
					particles.push({
						x: Math.random() * width,
						y: line + (Math.random() - 0.5) * 8,
						vx: (Math.random() - 0.5) * 2.4,
						vy: (entering ? 1 : -1) * (0.6 + Math.random() * 3.2),
						life: 1,
						size: 1 + Math.random() * 3,
					});
				}
				const glow = context.createLinearGradient(0, line - 60, 0, line + 60);
				glow.addColorStop(0, `rgba(${CYAN}, 0)`);
				glow.addColorStop(0.5, `rgba(${CYAN}, 0.45)`);
				glow.addColorStop(1, `rgba(${CYAN}, 0)`);
				context.fillStyle = glow;
				context.fillRect(0, line - 60, width, 120);
				context.fillStyle = `rgb(${CYAN})`;
				context.fillRect(0, line - 1, width, 2);
			}

			for (let i = particles.length - 1; i >= 0; i--) {
				const p = particles[i];
				p.x += p.vx;
				p.y += p.vy;
				p.life -= 0.025;
				if (p.life <= 0) {
					particles.splice(i, 1);
					continue;
				}
				context.fillStyle = `rgba(${CYAN}, ${p.life})`;
				context.fillRect(p.x, p.y, p.size, p.size);
			}

			if (t < 1) frame = requestAnimationFrame(step);
			else onDone();
		};
		frame = requestAnimationFrame(step);
		return () => {
			cancelAnimationFrame(frame);
			clearTimeout(fallback);
			if (element) element.style.clipPath = "";
		};
	}, [layer, direction, onDone]);

	return (
		<canvas
			ref={ref}
			aria-hidden="true"
			data-testid="run-transition"
			className="pointer-events-none fixed inset-0 z-[80] h-full w-full"
		/>
	);
}
