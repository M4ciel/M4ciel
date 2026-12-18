/**
 * Abas da navbar. `file` é só visual (nome de arquivo); o nome acessível vem do
 * i18n (`labelKey`) e inclui o nome de arquivo para o rótulo visível estar
 * contido no nome acessível (WCAG 2.5.3).
 */
export const NAV_ITEMS = [
	{ id: "hero", file: "home.tsx", labelKey: "navbar.home" },
	{ id: "about", file: "about.md", labelKey: "navbar.about" },
	{ id: "experience", file: "experience.ts", labelKey: "navbar.experience" },
	{ id: "techs", file: "techs.json", labelKey: "navbar.techs" },
	{ id: "data-journey", file: "journey.sql", labelKey: "navbar.journey" },
	{ id: "projects", file: "projects.tsx", labelKey: "navbar.projects" },
	{ id: "contact", file: "contact.md", labelKey: "navbar.contact" },
] as const;
