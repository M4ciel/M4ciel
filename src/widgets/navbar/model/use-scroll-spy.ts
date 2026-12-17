import { useEffect, useState } from "react";

/**
 * Scroll-spy: devolve o id da seção "atual" (a última cujo topo já passou de
 * 40% da altura da janela). O IntersectionObserver só dispara o recálculo
 * quando uma seção cruza uma faixa fina em 40% da viewport.
 */
export function useScrollSpy(ids: readonly string[]) {
	const [active, setActive] = useState<string>(ids[0]);

	useEffect(() => {
		const elements = ids
			.map((id) => document.getElementById(id))
			.filter((element): element is HTMLElement => element !== null);
		if (elements.length === 0) return;

		const compute = () => {
			const line = window.innerHeight * 0.4;
			let current = elements[0].id;
			// Ordem do DOM (não da navbar): a última seção com topo acima da linha.
			const ordered = [...elements].sort(
				(a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top,
			);
			for (const element of ordered) {
				if (element.getBoundingClientRect().top <= line) current = element.id;
			}
			setActive(current);
		};

		const observer = new IntersectionObserver(compute, {
			rootMargin: "-40% 0px -59% 0px",
			threshold: [0, 1],
		});
		elements.forEach((element) => observer.observe(element));
		compute();
		window.addEventListener("resize", compute);
		return () => {
			observer.disconnect();
			window.removeEventListener("resize", compute);
		};
	}, [ids]);

	return [active, setActive] as const;
}
