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
		const hidden = terminalHeight();
		if (element.getBoundingClientRect().top < window.innerHeight - hidden) return;

		let timer: ReturnType<typeof setTimeout> | undefined;
		const clear = () => {
			delete element.dataset.reveal;
			element.style.removeProperty("--reveal-delay");
		};
		element.dataset.reveal = "pending";
		element.style.setProperty("--reveal-delay", `${delay}ms`);

		const observer = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return;
				observer.disconnect();
				element.dataset.reveal = "in";
				// sem o atributo, as transições de hover do próprio elemento voltam a valer
				timer = setTimeout(clear, delay + DURATION_MS);
			},
			{ rootMargin: `0px 0px -${hidden}px 0px` },
		);
		observer.observe(element);
		return () => {
			observer.disconnect();
			clearTimeout(timer);
			clear();
		};
	}, [delay]);

	return <Slot ref={ref} {...props} />;
}

export { Reveal };
