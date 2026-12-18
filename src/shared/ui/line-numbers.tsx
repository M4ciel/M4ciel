import { useEffect, useRef, useState } from "react";
import { cn } from "@/shared/lib";

/** Passo entre números, em px (o mesmo de `leading-5`). */
const LINE_HEIGHT = 20;

/**
 * Coluna única de números de linha na margem da página (evocação de editor),
 * contínua do topo ao fim. A quantidade acompanha a altura do container
 * (`ResizeObserver`); é um só nó de texto, sem afetar o layout. Decorativa:
 * `aria-hidden`, sem interação e escondida abaixo de 1024px (o conteúdo só abre
 * espaço para ela a partir daí). Posicione dentro de um container `relative`.
 */
function LineNumbers({ className }: { className?: string }) {
	const ref = useRef<HTMLDivElement>(null);
	const [count, setCount] = useState(0);

	useEffect(() => {
		const element = ref.current;
		if (!element) return;
		const observer = new ResizeObserver(() => {
			const padding = parseFloat(getComputedStyle(element).paddingTop) || 0;
			setCount(Math.max(0, Math.floor((element.clientHeight - padding) / LINE_HEIGHT)));
		});
		observer.observe(element);
		return () => observer.disconnect();
	}, []);

	return (
		<div
			ref={ref}
			aria-hidden="true"
			data-testid="line-numbers"
			className={cn(
				"pointer-events-none absolute inset-y-0 left-6 hidden w-8 overflow-hidden font-mono text-[11px] leading-5 whitespace-pre text-fg-muted/60 select-none lg:block",
				className,
			)}
		>
			{Array.from({ length: count }, (_, index) => String(index + 1).padStart(2, "0")).join("\n")}
		</div>
	);
}

export { LineNumbers };
