import { Github, Linkedin } from "lucide-react";
import type { JSX } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/shared/ui";

type FooterLink = {
	id: string;
	label: string;
	href: string;
};

const footerIcons: Record<string, JSX.Element> = {
	github: <Github aria-hidden />,
	linkedin: <Linkedin aria-hidden />,
};

const Footer = () => {
	const { t } = useTranslation();
	const links = t("footer.links", { returnObjects: true }) as FooterLink[];

	return (
		<footer className="border-t border-border text-fg">
			<div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-6 py-8 sm:flex-row sm:items-center sm:justify-between lg:pl-24">
				<p className="font-mono text-xs text-fg-muted">
					{t("footer.copy", { year: new Date().getFullYear() })}
				</p>
				<ul className="flex flex-wrap gap-2">
					{links?.map((link) => (
						<li key={link.id}>
							<Button asChild variant="ghost" size="sm">
								<a href={link.href} target="_blank" rel="noreferrer">
									{footerIcons[link.id]}
									{link.label}
								</a>
							</Button>
						</li>
					))}
				</ul>
			</div>
		</footer>
	);
};

export default Footer;
