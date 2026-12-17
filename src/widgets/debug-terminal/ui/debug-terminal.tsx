import { useLayoutEffect, useRef } from "react";
import { useDebugLog, type LogLevel } from "@/shared/lib";
import { useDebugEvents } from "../model/use-debug-events";
import "./debug-terminal.css";

const LEVEL_WIDTH = 5;
const padLevel = (level: LogLevel) => level.padEnd(LEVEL_WIDTH, " ");

/**
 * Terminal fixo no rodapé, sempre expandido (sem botão de recolher e sem
 * preferência salva). Mostra logs de debug reais do site. É decorativo: fica
 * fora do foco e da árvore de acessibilidade (ver docs/design.md).
 */
export function DebugTerminal() {
	useDebugEvents();
	const { lines, total, errors } = useDebugLog();
	const bodyRef = useRef<HTMLDivElement>(null);

	// Auto-scroll: o painel é overflow:hidden (não vira região rolável focável),
	// então a última linha é mantida visível por código.
	useLayoutEffect(() => {
		const body = bodyRef.current;
		if (body) body.scrollTop = body.scrollHeight;
	}, [lines]);

	return (
		<div className="debug-terminal" data-testid="debug-terminal" aria-hidden="true">
			<div className="debug-terminal__bar">
				<span className="debug-terminal__status">
					<span
						className="debug-terminal__dot"
						data-state={errors > 0 ? "error" : "ok"}
					/>
					ready · main · {total} logs · {errors} erros
				</span>
				<span className="debug-terminal__tabs">
					<span className="debug-terminal__tab" data-active="true">
						LOGS
					</span>
					<span className="debug-terminal__tab">EVENTS</span>
				</span>
			</div>
			<div className="debug-terminal__body">
				<div
					ref={bodyRef}
					className="debug-terminal__lines"
					role="log"
					aria-live="off"
					aria-label="Terminal de debug: registro decorativo dos eventos do site"
				>
					{lines.map((line, index) => (
						<div key={line.id} className="debug-terminal__line" data-level={line.level}>
							<span className="debug-terminal__time">[{line.time}]</span>{" "}
							<span className="debug-terminal__level">{padLevel(line.level)}</span>{" "}
							<span className="debug-terminal__message">{line.message}</span>
							{index === lines.length - 1 && (
								<span className="debug-terminal__cursor"> ▌</span>
							)}
						</div>
					))}
				</div>
			</div>
		</div>
	);
}
