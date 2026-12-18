import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { LanguageSwitcher } from "@/features/language-switcher";
import { closeProduct, isMotionOn } from "@/shared/lib";
import "./product-shell.css";

const LINKS = ["features", "changelog", "apps"] as const;

/** Leva ao início exato da seção (as presas ao scroll começam no primeiro passo). */
function scrollTo(id: string) {
	const element = document.getElementById(id);
	if (!element) return;
	const top = element.getBoundingClientRect().top + window.scrollY;
	window.scrollTo({ top, behavior: isMotionOn() ? "smooth" : "instant" });
}

/**
 * Navegação flutuante em pílula. "Stop" fica sempre à vista; os atalhos viram
 * um menu em telas estreitas. São botões (um `href="#..."` sairia da rota).
 */
export function ProductNav() {
	const { t } = useTranslation();
	const [open, setOpen] = useState(false);

	useEffect(() => {
		if (!open) return;
		const close = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
		window.addEventListener("keydown", close);
		return () => window.removeEventListener("keydown", close);
	}, [open]);

	const go = (id: string) => {
		setOpen(false);
		scrollTo(id);
	};

	return (
		<nav className="p-nav" aria-label={t("product.nav.label")}>
			<button type="button" className="p-nav__brand" onClick={() => go("p-home")}>
				<span className="p-nav__name">Caio </span>v8.0
			</button>
			<button
				type="button"
				className="p-button p-button--small p-nav__menu"
				aria-expanded={open}
				aria-controls="p-nav-links"
				aria-label={t("product.nav.menu")}
				onClick={() => setOpen((value) => !value)}
			>
				<span aria-hidden="true">{open ? "✕" : "☰"}</span>
			</button>
			<ul id="p-nav-links" className="p-nav__links" data-open={open}>
				{LINKS.map((id) => (
					<li key={id}>
						<button type="button" onClick={() => go(`p-${id}`)}>
							{t(`product.sections.${id}`)}
						</button>
					</li>
				))}
			</ul>
			<button type="button" className="p-button p-button--primary p-button--small" onClick={() => go("p-contact")}>
				{t("product.nav.talk")}
			</button>
			<LanguageSwitcher />
			<button type="button" className="p-button p-button--small p-nav__stop" onClick={closeProduct}>
				<span aria-hidden="true">■</span> Stop
			</button>
		</nav>
	);
}
