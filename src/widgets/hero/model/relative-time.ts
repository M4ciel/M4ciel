const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
	["year", 31_536_000],
	["month", 2_592_000],
	["week", 604_800],
	["day", 86_400],
	["hour", 3_600],
	["minute", 60],
];

/** "há 3 dias" / "3 days ago", na maior unidade que couber. `null` para data inválida. */
export function relativeTime(date: Date, language: string, now = Date.now()) {
	// NaN faria o Intl.RelativeTimeFormat lançar RangeError
	if (Number.isNaN(date.getTime())) return null;
	const seconds = Math.max(0, (now - date.getTime()) / 1000);
	const [unit, size] = UNITS.find(([, length]) => seconds >= length) ?? ["second", Infinity];
	return new Intl.RelativeTimeFormat(language, { numeric: "auto" }).format(
		-Math.floor(seconds / size),
		unit,
	);
}
