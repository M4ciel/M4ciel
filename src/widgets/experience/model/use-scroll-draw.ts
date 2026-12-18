import { useEffect, useRef } from "react";
import { prefersReducedMotion, terminalHeight } from "@/shared/lib";

/**
 * Escreve em `--draw` (0 a 1) quanto do elemento já passou pela marca de leitura
 * (80% da área visível acima do terminal). Sem a variável, o CSS usa 1: linha
 * inteira, que é o caso de `prefers-reduced-motion`.
 */
export function useScrollDraw<T extends HTMLElement>() {
	const ref = useRef<T>(null);

	useEffect(() => {
		const element = ref.current;
		if (!element || prefersReducedMotion()) return;
		let frame = 0;
		const update = () => {
			frame = 0;
			const { top, height } = element.getBoundingClientRect();
			const mark = (window.innerHeight - terminalHeight()) * 0.8;
			const ratio = height > 0 ? Math.min(1, Math.max(0, (mark - top) / height)) : 1;
			element.style.setProperty("--draw", ratio.toFixed(4));
		};
		const schedule = () => {
			frame ||= requestAnimationFrame(update);
		};
		update();
		window.addEventListener("scroll", schedule, { passive: true });
		window.addEventListener("resize", schedule);
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener("scroll", schedule);
			window.removeEventListener("resize", schedule);
			element.style.removeProperty("--draw");
		};
	}, []);

	return ref;
}
