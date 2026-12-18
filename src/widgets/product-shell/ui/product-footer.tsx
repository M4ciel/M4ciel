import { useTranslation } from "react-i18next";

/** Rodapé provisório: a seção de contato completa entra na PR de contato. */
export function ProductFooter() {
	const { t } = useTranslation();
	const links = t("footer.links", { returnObjects: true }) as { id: string; label: string; href: string }[];

	return (
		<footer id="p-contact" data-product-section className="p-section p-footer">
			<h2 className="p-heading">{t("product.nav.talk")}</h2>
			<p className="p-footer__links">
				{links.map((link) => (
					<a key={link.id} className="p-button" href={link.href} target="_blank" rel="noreferrer">
						{link.label}
					</a>
				))}
			</p>
		</footer>
	);
}
