import { CalendarDays, Linkedin, Mail } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ContactForm } from "@/features/contact-form";
import {
	Button,
	Card,
	LineNumbers,
	SectionHeading,
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "@/shared/ui";

const Contact = () => {
	const { t } = useTranslation();

	return (
		<section id="contact" className="relative w-full py-16 text-fg">
			<LineNumbers count={60} data-testid="contact-line-numbers" />

			<div className="mx-auto w-full max-w-6xl space-y-8 px-6 lg:pl-24">
				<SectionHeading
					number="07"
					label={t("contacts.label")}
					title={t("contacts.title")}
					description={t("contacts.description")}
				/>

				<div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
					<ContactForm />

					<Card className="reveal h-fit gap-3 px-5 py-5">
						<p className="label-mono text-fg-muted">{t("contacts.buttons.email")}</p>
						<Button asChild variant="secondary" size="lg">
							<a href="mailto:caiolmaciell@gmail.com" target="_blank" rel="noreferrer">
								<Mail aria-hidden />
								{t("contacts.buttons.email")}
							</a>
						</Button>
						<Button asChild variant="secondary" size="lg">
							<a
								href="https://www.linkedin.com/in/caio-maciel"
								target="_blank"
								rel="noreferrer"
							>
								<Linkedin aria-hidden />
								{t("contacts.buttons.linkedin")}
							</a>
						</Button>
						<Sheet>
							<SheetTrigger asChild>
								<Button variant="outline" size="lg">
									<CalendarDays aria-hidden />
									{t("contacts.calendly.cta")}
								</Button>
							</SheetTrigger>
							<SheetContent
								side="bottom"
								className="flex h-[85vh] flex-col border-t border-border bg-bg/95 text-fg backdrop-blur-md sm:h-[70vh]"
							>
								<div className="overflow-y-auto px-1">
									<SheetHeader className="text-left">
										<SheetTitle className="text-2xl font-semibold text-fg">
											{t("contacts.calendly.title")}
										</SheetTitle>
										<SheetDescription className="text-base text-fg-muted">
											{t("contacts.calendly.subtitle")}
										</SheetDescription>
									</SheetHeader>
									<p className="px-4 text-sm text-fg-muted">
										{t("contacts.calendly.description")}
									</p>
									<div className="mt-6 overflow-hidden rounded-lg border border-border bg-surface">
										<div className="relative w-full pt-[125%] sm:pt-[65%]">
											<iframe
												src="https://calendly.com/caiolmaciell/30min"
												title="Calendly scheduling"
												className="absolute inset-0 h-full w-full"
												frameBorder="0"
												allowFullScreen
											/>
										</div>
									</div>
								</div>
							</SheetContent>
						</Sheet>
					</Card>
				</div>
			</div>
		</section>
	);
};

export default Contact;
