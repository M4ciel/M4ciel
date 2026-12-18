import { useEffect, useRef } from "react";

/** Barra fina de "build" no topo: quanto da página já foi percorrido. Decorativa. */
export function ScrollProgress() {
	const ref = useRef<HTMLSpanElement>(null);

	useEffect(() => {
		let frame = 0;
		const update = () => {
			frame = 0;
			const max =
				document.documentElement.scrollHeight - window.innerHeight;
			const ratio =
				max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
			if (ref.current)
				ref.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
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
	}, []);

	return (
		<span
			ref={ref}
			aria-hidden="true"
			data-testid="build-progress"
			className="bg-brand pointer-events-none absolute inset-x-0 top-0 h-0.5 origin-left"
			style={{ transform: "scaleX(0)" }}
		/>
	);
}
