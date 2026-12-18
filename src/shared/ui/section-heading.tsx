import * as React from "react";

/**
 * Cabeçalho de seção no estilo editor: `02 ── // RÓTULO`, título (h2) e
 * descrição. O número, a linha e o `//` são decoração (`aria-hidden`).
 */
function SectionHeading({
	number,
	label,
	title,
	description,
	children,
}: {
	number: string;
	label: string;
	title: string;
	description?: string;
	children?: React.ReactNode;
}) {
	return (
		<header className="reveal space-y-4">
			<div className="flex items-center gap-3 font-mono text-xs">
				<span aria-hidden="true" className="text-fg-muted">
					{number}
				</span>
				<span aria-hidden="true" className="h-px w-12 bg-border-strong" />
				<span className="text-brand-ink">
					<span aria-hidden="true">{"// "}</span>
					{label}
				</span>
			</div>
			<h2 className="text-3xl font-semibold tracking-tight md:text-4xl">{title}</h2>
			{description && <p className="max-w-3xl text-base text-fg-muted md:text-lg">{description}</p>}
			{children}
		</header>
	);
}

export { SectionHeading };
