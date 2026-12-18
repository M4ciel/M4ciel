import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { prefersReducedMotion, terminalHeight } from "@/shared/lib";
import "./reveal.css";

/** Duração da transição em reveal.css; depois dela o atributo é removido. */
const DURATION_MS = 500;

/**
 * Entrada suave (fade + 12px) quando o filho entra na tela. Sem dependência:
 * IntersectionObserver + CSS. O que já está visível ao montar nunca é escondido
 * (não atrasa conteúdo) e com `prefers-reduced-motion` nada é feito.
 * `delay` (ms) cria o escalonamento entre itens vizinhos.
 */
function Reveal({ delay = 0, ...props }: { delay?: number; children: React.ReactElement }) {
	const ref = React.useRef<HTMLElement>(null);

	React.useLayoutEffect(() => {
		const element = ref.current;
		if (!element || prefersReducedMotion()) return;
		if (element.getBoundingClientRect().top < window.innerHeight - terminalHeight()) return;

		let timer: ReturnType<typeof setTimeout> | undefined;
		let observer: IntersectionObserver | undefined;
		// a altura do terminal muda neste breakpoint, e o rootMargin não pode ser alterado
		const breakpoint = window.matchMedia("(min-width: 768px)");
		const clear = () => {
			delete element.dataset.reveal;
			element.style.removeProperty("--reveal-delay");
		};
		const onIntersect: IntersectionObserverCallback = ([entry]) => {
			if (!entry.isIntersecting) return;
			observer?.disconnect();
			breakpoint.removeEventListener("change", observe);
			element.dataset.reveal = "in";
			// sem o atributo, as transições de hover do próprio elemento voltam a valer
			timer = setTimeout(clear, delay + DURATION_MS);
		};
		// só roda enquanto o elemento está pendente: o que já apareceu nunca é escondido de novo
		const observe = () => {
			observer?.disconnect();
			observer = new IntersectionObserver(onIntersect, {
				rootMargin: `0px 0px -${terminalHeight()}px 0px`,
			});
			observer.observe(element);
		};

		element.dataset.reveal = "pending";
		element.style.setProperty("--reveal-delay", `${delay}ms`);
		observe();
		breakpoint.addEventListener("change", observe);
		return () => {
			observer?.disconnect();
			breakpoint.removeEventListener("change", observe);
			clearTimeout(timer);
			clear();
		};
	}, [delay]);

	return <Slot ref={ref} {...props} />;
}

export { Reveal };
