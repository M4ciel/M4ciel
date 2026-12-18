import { Github, Linkedin } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/shared/ui";

const ICONS = { github: Github, linkedin: Linkedin };

/** GitHub e LinkedIn: mesmas URLs do footer (mesma fonte no i18n). */
export function SocialLinks() {
	const { t } = useTranslation();
	const links = t("footer.links", { returnObjects: true }) as {
		id: keyof typeof ICONS;
		label: string;
		href: string;
	}[];

	return (
		<ul className="flex gap-1">
			{links.map((link) => {
				const Icon = ICONS[link.id];
				if (!Icon) return null;
				return (
					<li key={link.id}>
						<Button asChild variant="ghost" size="icon" className="size-8">
							<a href={link.href} target="_blank" rel="noreferrer" aria-label={link.label}>
								<Icon aria-hidden />
							</a>
						</Button>
					</li>
				);
			})}
		</ul>
	);
}
