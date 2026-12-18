import { useTranslation } from "react-i18next";
import { closeProduct } from "@/shared/lib";
import "./product-contact.css";

export function ProductFooter() {
	const { t } = useTranslation();

	return (
		<footer className="p-footer">
			<p>{t("footer.copy", { year: new Date().getFullYear() })}</p>
			<button type="button" className="p-button p-button--small" onClick={closeProduct}>
				{t("product.contact.back")}
			</button>
		</footer>
	);
}
