import { useTranslation } from "react-i18next";
import { useProjects } from "@/entities/project";
import { PROFILE } from "../model/profile";
import { relativeTime } from "../model/relative-time";

/** Push mais velho que isto não é novidade: a linha some. */
const MAX_AGE_MS = 90 * 86_400_000;

/**
 * Último push (fora o do próprio site) entre os repositórios que o site já busca para a seção de projetos
 * (mesma query: nenhuma requisição a mais). Sem dado, não mostra nada.
 */
export function LastPush() {
	const { t, i18n } = useTranslation();
	const { repos } = useProjects();
	// datas ausentes ou malformadas ficam de fora
	const [latest] = repos
		.map((repo) => ({ name: repo.name, time: Date.parse(repo.pushed_at ?? "") }))
		.filter(({ name, time }) => name !== PROFILE.siteRepo && !Number.isNaN(time))
		.sort((a, b) => b.time - a.time);
	const when = latest && relativeTime(new Date(latest.time), i18n.language);
	if (!when || Date.now() - latest.time > MAX_AGE_MS) return null;

	return (
		<span data-testid="last-push">
			{" · "}
			{t("hero.lastPush", { when })}
			{" · "}
			{latest.name}
		</span>
	);
}
