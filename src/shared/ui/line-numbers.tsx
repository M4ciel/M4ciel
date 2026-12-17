import * as React from "react";
import { cn } from "@/shared/lib";

/**
 * Coluna de números de linha na margem (evocação de editor). Decorativa:
 * `aria-hidden`, sem interação e escondida no mobile. Posicione dentro de um
 * container `relative`; o `overflow-hidden` corta o excesso de linhas.
 */
function LineNumbers({
	count = 60,
	className,
	...props
}: { count?: number } & React.ComponentProps<"div">) {
	return (
		<div
			aria-hidden="true"
			className={cn(
				"pointer-events-none absolute inset-y-0 left-6 hidden w-8 overflow-hidden font-mono text-[11px] leading-5 text-fg-muted/60 select-none md:block",
				className,
			)}
			{...props}
		>
			{Array.from({ length: count }, (_, index) => (
				<div key={index} className="h-5">
					{String(index + 1).padStart(2, "0")}
				</div>
			))}
		</div>
	);
}

export { LineNumbers };
