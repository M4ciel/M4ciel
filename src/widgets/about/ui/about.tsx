import { Globe, Heart, Sparkles, UsersRound, type LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, LineNumbers } from "@/shared/ui";

type AboutCard = {
	id: string;
	title: string;
	description: string;
	items: string[];
};

const CARD_ICONS: Record<string, LucideIcon> = {
	values: Sparkles,
	softSkills: UsersRound,
	hobbies: Heart,
	community: Globe,
};

const About = () => {
	const { t } = useTranslation();
	const cardsTranslation = t("about.cards", {
		returnObjects: true,
	}) as Record<string, AboutCard>;
	const cards = Object.values(cardsTranslation ?? {});

	return (
		<section id="about" className="relative w-full py-16 text-fg">
			<LineNumbers count={50} data-testid="about-line-numbers" />

			<div className="mx-auto w-full max-w-6xl space-y-8 px-6 lg:pl-24">
				<header className="reveal space-y-4">
					{/* Rótulo de seção: o número e a linha são decoração */}
					<div className="flex items-center gap-3 font-mono text-xs">
						<span aria-hidden="true" className="text-fg-muted">
							02
						</span>
						<span aria-hidden="true" className="h-px w-12 bg-border-strong" />
						<span className="text-brand-ink">
							<span aria-hidden="true">{"// "}</span>
							{t("about.label")}
						</span>
					</div>
					<h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
						{t("about.title")}
					</h2>
					<p className="max-w-3xl text-base text-fg-muted md:text-lg">
						{t("about.paragraphs.first")}
					</p>
				</header>

				<div className="grid gap-4 md:grid-cols-2">
					{cards.map((card) => {
						const Icon = CARD_ICONS[card.id] ?? Sparkles;
						return (
							<Card
								key={card.id}
								className="reveal gap-4 py-5 transition-colors hover:border-brand/40"
							>
								<CardHeader className="flex-row items-center gap-3 px-5">
									<span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-glass text-brand-ink">
										<Icon className="size-4" aria-hidden="true" />
									</span>
									<div className="space-y-1">
										<CardTitle className="text-sm font-semibold">{card.title}</CardTitle>
										<CardDescription className="font-mono text-xs">
											{card.description}
										</CardDescription>
									</div>
								</CardHeader>
								<CardContent className="px-5">
									<ul className="space-y-2 text-sm text-fg">
										{card.items.map((item) => (
											<li key={`${card.id}-${item}`} className="flex items-start gap-2.5">
												<span
													aria-hidden="true"
													className="mt-2 size-1 shrink-0 rounded-full bg-brand"
												/>
												<span>{item}</span>
											</li>
										))}
									</ul>
								</CardContent>
							</Card>
						);
					})}
				</div>
			</div>
		</section>
	);
};

export default About;
