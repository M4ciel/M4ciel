import { useEffect, useState } from "react";
import { useInView, useMotion } from "@/shared/lib";

const DURATION_MS = 1200;

/** Número que conta até o valor quando entra na tela (ex.: "+8"). O leitor de tela lê o final. */
export function Counter({ value, label }: { value: string; label: string }) {
	const { ref, inView } = useInView<HTMLLIElement>(true);
	const motion = useMotion();
	const [, prefix = "", digits = "0", suffix = ""] = /^(\D*)(\d+)(.*)$/.exec(value) ?? [];
	const target = Number(digits);
	const [current, setCurrent] = useState(0);

	useEffect(() => {
		if (!inView || !motion) return;
		let frame = 0;
		let start: number | null = null;
		const step = (now: number) => {
			start ??= now;
			const t = Math.min(1, (now - start) / DURATION_MS);
			setCurrent(Math.round(target * (1 - (1 - t) ** 3)));
			if (t < 1) frame = requestAnimationFrame(step);
		};
		frame = requestAnimationFrame(step);
		return () => cancelAnimationFrame(frame);
	}, [inView, motion, target]);

	return (
		<li ref={ref} className="p-counter">
			<span className="p-counter__value" aria-hidden="true">
				{prefix}
				{motion ? current : target}
				{suffix}
			</span>
			<span className="sr-only">{value}</span>
			<span className="p-counter__label">{label}</span>
		</li>
	);
}
