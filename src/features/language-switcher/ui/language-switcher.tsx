import { useTranslation } from "react-i18next";
import { cn } from "@/shared/lib";

const LANGUAGES = [
	{ code: "pt", label: "Português (BR)" },
	{ code: "en", label: "English (US)" },
] as const;

/** Troca PT/EN: dois botões compactos (o ativo fica em destaque). */
export const LanguageSwitcher = ({ className }: { className?: string }) => {
	const { i18n, t } = useTranslation();
	const current = (i18n.resolvedLanguage ?? i18n.language ?? "pt").split("-")[0];

	return (
		<div
			role="group"
			aria-label={t("navbar.language")}
			className={cn("flex items-center gap-1.5 font-mono text-xs", className)}
		>
			{LANGUAGES.map((language) => {
				const active = language.code === current;
				return (
					<button
						key={language.code}
						type="button"
						aria-pressed={active}
						aria-label={`${language.code.toUpperCase()}, ${language.label}`}
						data-active={active}
						onClick={() => {
							if (!active) void i18n.changeLanguage(language.code);
						}}
						className="cursor-pointer rounded-full border border-border px-2.5 py-1 text-fg-muted transition-[color,background-color,border-color] outline-none hover:border-border-strong hover:text-fg focus-visible:ring-2 focus-visible:ring-ring data-[active=true]:border-brand/50 data-[active=true]:bg-brand/10 data-[active=true]:text-brand-ink"
					>
						{language.code.toUpperCase()}
					</button>
				);
			})}
		</div>
	);
};
