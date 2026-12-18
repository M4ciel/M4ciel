import { cn } from "@/shared/lib";

/** Tag HTML decorativa do hero ("o código em volta do texto"): fora do leitor de tela. */
export function CodeTag({ children, className }: { children: string; className?: string }) {
	return (
		<span
			aria-hidden="true"
			className={cn("block font-mono text-xs leading-4 text-fg-muted/75 select-none", className)}
		>
			{children}
		</span>
	);
}
