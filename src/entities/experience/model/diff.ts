import type { ExperienceItem } from "./types";

export type DiffLine = { sign: "+" | "-"; text: string };

/** `"- texto"` é linha removida; `"+ texto"` (ou sem sinal) é incluída. */
export const parseDiffLine = (line: string): DiffLine => ({
	sign: line.startsWith("-") && !/^-\d/.test(line) ? "-" : "+",
	text: line.replace(/^(\+|-(?!\d))\s*/, ""),
});

/** Total de linhas do commit, contando os resultados (métricas). */
export function diffStats(item: ExperienceItem) {
	const lines = item.files.flatMap((file) => file.lines).map(parseDiffLine);
	const removed = lines.filter((line) => line.sign === "-").length;
	return { added: lines.length - removed + item.metrics.length, removed };
}
