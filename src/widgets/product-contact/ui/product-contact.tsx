import { Download, Github, Linkedin } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ContactForm } from "@/features/contact-form";
import { CV_FILES } from "@/shared/config";
import "./product-contact.css";

const ICONS = { github: Github, linkedin: Linkedin };

export function ProductContact() {
	const { t, i18n } = useTranslation();
	const cv = CV_FILES[i18n.language?.startsWith("pt") ? "pt" : "en"];
	const date = new Date().toISOString().split("T")[0];
	const links = t("footer.links", { returnObjects: true }) as { id: keyof typeof ICONS; label: string; href: string }[];

	return (
		<section id="p-contact" data-product-section className="p-section p-contact">
			<p className="p-kicker">{t("product.contact.kicker")}</p>
			<h2 className="p-heading">{t("product.nav.talk")}</h2>
			<p className="p-lead">{t("contacts.description")}</p>
			<div className="p-contact__grid">
				<ContactForm />
				<ul className="p-contact__links">
					{(["data", "dev"] as const).map((kind) => (
						<li key={kind}>
							<a
								className="p-button"
								href={cv[kind]}
								download={`${t(`hero.downloadButton.${kind}.file`)}_${date}`}
								target="_blank"
								rel="noreferrer"
							>
								<Download aria-hidden size={18} />
								{t(`hero.downloadButton.${kind}.title`)}
							</a>
						</li>
					))}
					{links.map((link) => {
						const Icon = ICONS[link.id];
						return (
							<li key={link.id}>
								<a className="p-button" href={link.href} target="_blank" rel="noreferrer">
									{Icon && <Icon aria-hidden size={18} />}
									{link.label}
								</a>
							</li>
						);
					})}
				</ul>
			</div>
		</section>
	);
}
