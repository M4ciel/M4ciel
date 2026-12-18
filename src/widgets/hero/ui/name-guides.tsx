import { useEffect, useState, type ReactNode, type Ref } from "react";
import { useBoxModel } from "../model/use-box-model";
import "./name-guides.css";

/** Quanto tempo as guias ficam plenas no load e depois de um toque. */
const ACTIVE_MS = 3000;

/** `[8, 12, 8, 12]` → `8 12`, como o atalho do CSS. */
const shorthand = ([top, right, bottom, left]: number[]) => {
	const values =
		top === bottom && right === left ? (top === right ? [top] : [top, right]) : [top, right, bottom, left];
	return values.map((value) => Math.round(value)).join(" ");
};

/**
 * Guias estilo devtools em volta do título: margin tracejada, padding hachurado e
 * os valores medidos. São sobreposições absolutas (sem layout shift), decorativas.
 */
export function NameGuides({ children }: { children: (ref: Ref<HTMLHeadingElement>) => ReactNode }) {
	const { ref, box } = useBoxModel<HTMLHeadingElement>();
	const [active, setActive] = useState(true);

	useEffect(() => {
		if (!active) return;
		const timer = setTimeout(() => setActive(false), ACTIVE_MS);
		return () => clearTimeout(timer);
	}, [active]);

	return (
		<div
			className="name-guides relative flow-root w-fit max-w-full"
			data-testid="name-guides"
			data-active={active || undefined}
			onPointerDown={(event) => event.pointerType === "touch" && setActive(true)}
		>
			{children(ref)}
			{box && (
				<div aria-hidden="true" className="name-guides__overlay pointer-events-none absolute inset-0">
					<span className="name-guides__margin absolute inset-0" />
					<span
						className="name-guides__padding absolute"
						style={{
							inset: box.margin.map((value) => `${value}px`).join(" "),
							padding: box.padding.map((value) => `${value}px`).join(" "),
						}}
					/>
					<span className="name-guides__label absolute right-0 bottom-full">
						margin {shorthand(box.margin)} · padding {shorthand(box.padding)}
					</span>
					<span data-testid="guides-size" className="name-guides__label absolute top-full right-0">
						{box.width} × {box.height}
					</span>
				</div>
			)}
		</div>
	);
}
