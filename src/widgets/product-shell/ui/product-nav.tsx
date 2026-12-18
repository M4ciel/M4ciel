import { useTranslation } from "react-i18next";
import { LanguageSwitcher } from "@/features/language-switcher";
import { closeProduct, isMotionOn } from "@/shared/lib";
import "./product-shell.css";

const scrollTo = (id: string) =>
	document.getElementById(id)?.scrollIntoView({ behavior: isMotionOn() ? "smooth" : "instant" });

/** Navegação flutuante em pílula. "Stop" fica sempre à vista. */
export function ProductNav() {
	const { t } = useTranslation();

	return (
		<nav className="p-nav" aria-label={t("product.nav.label")}>
			<button type="button" className="p-nav__brand" onClick={() => scrollTo("p-home")}>
				<span className="p-nav__name">Caio </span>v8.0
			</button>
			<button type="button" className="p-button p-button--primary p-button--small" onClick={() => scrollTo("p-contact")}>
				{t("product.nav.talk")}
			</button>
			<LanguageSwitcher />
			<button type="button" className="p-button p-button--small p-nav__stop" onClick={closeProduct}>
				<span aria-hidden="true">■</span> Stop
			</button>
		</nav>
	);
}
