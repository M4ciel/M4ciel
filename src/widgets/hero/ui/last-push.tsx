import { useTranslation } from "react-i18next";
import { useProjects } from "@/entities/project";
import { relativeTime } from "../model/relative-time";

/**
 * Último push entre os repositórios que o site já busca para a seção de projetos
 * (mesma query: nenhuma requisição a mais). Sem dado, não mostra nada.
 */
export function LastPush() {
	const { t, i18n } = useTranslation();
	const { repos } = useProjects();
	const [latest] = repos
		.filter((repo) => repo.pushed_at)
		.sort((a, b) => Date.parse(b.pushed_at!) - Date.parse(a.pushed_at!));
	if (!latest) return null;

	return (
		<span data-testid="last-push">
			{" · "}
			{t("hero.lastPush", { when: relativeTime(new Date(latest.pushed_at!), i18n.language) })}
			{" · "}
			{latest.name}
		</span>
	);
}
