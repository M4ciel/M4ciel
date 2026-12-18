import {
	Globe,
	Heart,
	Sparkles,
	UsersRound,
	type LucideIcon,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	LineNumbers,
	Reveal,
	SectionHeading,
} from "@/shared/ui";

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
		<section id="about" className="text-fg relative w-full py-16">
			<LineNumbers count={50} data-testid="about-line-numbers" />

			<div className="mx-auto w-full max-w-6xl space-y-8 px-6 lg:pl-24">
				<SectionHeading
					number="02"
					label={t("about.label")}
					title={t("about.title")}
				>
					<p className="text-fg-muted max-w-3xl text-base md:text-lg">
						{t("about.paragraphs.first")}
					</p>
				</SectionHeading>

				<div className="grid gap-4 md:grid-cols-2">
					{cards.map((card, index) => {
						const Icon = CARD_ICONS[card.id] ?? Sparkles;
						return (
							<Reveal key={card.id} delay={(index % 2) * 90}>
								<Card className="hover:border-brand/40 gap-4 py-5 transition-colors">
									<CardHeader className="flex-row items-center gap-3 px-5">
										<span className="border-border bg-glass text-brand-ink flex size-9 shrink-0 items-center justify-center rounded-lg border">
											<Icon
												className="size-4"
												aria-hidden="true"
											/>
										</span>
										<div className="space-y-1">
											<CardTitle className="text-sm font-semibold">
												{card.title}
											</CardTitle>
											<CardDescription className="font-mono text-xs">
												{card.description}
											</CardDescription>
										</div>
									</CardHeader>
									<CardContent className="px-5">
										<ul className="text-fg space-y-2 text-sm">
											{card.items.map((item) => (
												<li
													key={`${card.id}-${item}`}
													className="flex items-start gap-2.5"
												>
													<span
														aria-hidden="true"
														className="bg-brand mt-2 size-1 shrink-0 rounded-full"
													/>
													<span>{item}</span>
												</li>
											))}
										</ul>
									</CardContent>
								</Card>
							</Reveal>
						);
					})}
				</div>
			</div>
		</section>
	);
};

export default About;
