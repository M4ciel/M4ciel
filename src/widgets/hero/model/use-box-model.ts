import { useEffect, useRef, useState } from "react";

export interface BoxModel {
	/** Valores computados em px: [topo, direita, base, esquerda]. */
	margin: number[];
	padding: number[];
	/** Caixa com borda, como o devtools mostra. */
	width: number;
	height: number;
}

const SIDES = ["Top", "Right", "Bottom", "Left"] as const;

/** Mede o box model real do elemento e acompanha mudanças de tamanho. */
export function useBoxModel<T extends HTMLElement>() {
	const ref = useRef<T>(null);
	const [box, setBox] = useState<BoxModel | null>(null);

	useEffect(() => {
		const element = ref.current;
		if (!element) return;
		const measure = () => {
			const style = getComputedStyle(element);
			const sides = (property: "margin" | "padding") =>
				SIDES.map((side) => parseFloat(style[`${property}${side}`]) || 0);
			setBox({
				margin: sides("margin"),
				padding: sides("padding"),
				width: element.offsetWidth,
				height: element.offsetHeight,
			});
		};
		const observer = new ResizeObserver(measure);
		observer.observe(element, { box: "border-box" });
		return () => observer.disconnect();
	}, []);

	return { ref, box };
}
