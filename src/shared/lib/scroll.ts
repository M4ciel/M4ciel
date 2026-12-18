import { useEffect, useRef, useState, type RefObject } from "react";

/** `true` enquanto o elemento está na tela; com `once`, fica `true` depois da primeira vez. */
export function useInView<T extends Element>(once = false) {
	const ref = useRef<T>(null);
	const [inView, setInView] = useState(false);

	useEffect(() => {
		const element = ref.current;
		if (!element) return;
		const observer = new IntersectionObserver(([entry]) => {
			setInView(entry.isIntersecting);
			if (once && entry.isIntersecting) observer.disconnect();
		});
		observer.observe(element);
		return () => observer.disconnect();
	}, [once]);

	return { ref, inView };
}

/**
 * Progresso (0 a 1) de um elemento mais alto que a tela enquanto ele a
 * atravessa: base das seções "presas". No máximo um cálculo por quadro.
 */
export function useScrollProgress(
	ref: RefObject<HTMLElement | null>,
	onProgress: (progress: number) => void,
	enabled = true,
) {
	const callback = useRef(onProgress);
	useEffect(() => {
		callback.current = onProgress;
	});

	useEffect(() => {
		const element = ref.current;
		if (!element || !enabled) return;
		let frame = 0;
		const update = () => {
			frame = 0;
			const { top, height } = element.getBoundingClientRect();
			const distance = height - window.innerHeight;
			callback.current(distance > 0 ? Math.min(1, Math.max(0, -top / distance)) : 0);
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
		};
	}, [ref, enabled]);
}

/** `true` se a media query casa (acompanha mudanças). */
export function useMediaQuery(query: string) {
	const [matches, setMatches] = useState(() => window.matchMedia(query).matches);

	useEffect(() => {
		const media = window.matchMedia(query);
		const update = () => setMatches(media.matches);
		update();
		media.addEventListener("change", update);
		return () => media.removeEventListener("change", update);
	}, [query]);

	return matches;
}
