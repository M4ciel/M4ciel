import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import type { ExperienceItem, ExperiencePeriod } from "./types";

/** `dd/mm/aaaa` -> Date. */
const parseDate = (value: string) => {
	const [day, month, year] = value.split("/").map(Number);
	return new Date(year, (month ?? 1) - 1, day ?? 1);
};

/** Mais recente primeiro: o cargo atual (sem fim) vem antes; empate pelo início. */
export const sortTimeline = (timeline: ExperienceItem[]) =>
	[...timeline].sort((a, b) => {
		const endA = a.period.end ? parseDate(a.period.end).getTime() : Number.MAX_SAFE_INTEGER;
		const endB = b.period.end ? parseDate(b.period.end).getTime() : Number.MAX_SAFE_INTEGER;
		if (endA !== endB) {
			return endB - endA;
		}
		return parseDate(b.period.start).getTime() - parseDate(a.period.start).getTime();
	});

/** Lê `experience.timeline` do i18n, ordena e formata os períodos no idioma atual. */
export function useExperience() {
	const { t, i18n } = useTranslation();
	const timelineTranslation = t("experience.timeline", {
		returnObjects: true,
	}) as ExperienceItem[] | Record<string, ExperienceItem>;
	const timeline = (
		Array.isArray(timelineTranslation)
			? timelineTranslation
			: Object.values(timelineTranslation ?? {})
	) as ExperienceItem[];
	const locale = i18n.language?.startsWith("pt") ? "pt-BR" : "en-US";
	const presentLabel = t("experience.present");
	const dateFormatter = useMemo(
		() => new Intl.DateTimeFormat(locale, { month: "short", year: "numeric" }),
		[locale],
	);

	const formatPeriod = (period: ExperiencePeriod) => {
		const start = dateFormatter.format(parseDate(period.start));
		const end = period.end ? dateFormatter.format(parseDate(period.end)) : presentLabel;
		return `${start} – ${end}`;
	};

	return { items: sortTimeline(timeline), formatPeriod };
}
