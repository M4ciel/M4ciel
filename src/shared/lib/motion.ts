/** `true` se a pessoa pediu movimento reduzido. */
export const prefersReducedMotion = () =>
	window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Altura atual do terminal fixo (px): o que fica atrás dele não conta como visível. */
export const terminalHeight = () =>
	parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--terminal-h")) || 0;
