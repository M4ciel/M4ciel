import { Loader2, SendHorizontal } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "@/shared/lib";
import { Button, Card, Input, Reveal, Textarea } from "@/shared/ui";
import {
	useContactForm,
	type ContactFormFields,
	type FormStatus,
} from "../model/use-contact-form";

const FIELDS: (keyof ContactFormFields)[] = ["name", "email", "message"];

const STATUS_STYLE: Record<Exclude<FormStatus, "idle">, string> = {
	success: "border-brand/40 bg-brand/10 text-brand-ink",
	missingEndpoint: "border-destructive-ink/40 text-destructive-ink",
	error: "border-destructive-ink/40 text-destructive-ink",
};

export function ContactForm() {
	const { t } = useTranslation();
	const {
		formData,
		errors,
		status,
		isSubmitting,
		handleChange,
		handleSubmit,
	} = useContactForm();

	return (
		<Reveal>
			<Card asChild className="gap-4 px-5 py-5">
				<form onSubmit={handleSubmit} noValidate>
					{FIELDS.map((field) => {
						const Field = field === "message" ? Textarea : Input;
						const errorId = `contact-${field}-error`;
						return (
							<div key={field}>
								<label
									htmlFor={`contact-${field}`}
									className="label-mono text-fg-muted"
								>
									{t(`contacts.form.${field}`)}
								</label>
								<Field
									id={`contact-${field}`}
									name={field}
									{...(field === "message"
										? { rows: 6 }
										: {
												type:
													field === "email"
														? "email"
														: "text",
											})}
									autoComplete={
										field === "message" ? "off" : field
									}
									value={formData[field]}
									onChange={(event) =>
										handleChange(field, event.target.value)
									}
									placeholder={t(
										`contacts.form.placeholders.${field}`,
									)}
									aria-invalid={Boolean(errors[field])}
									aria-describedby={
										errors[field] ? errorId : undefined
									}
									className="mt-2"
								/>
								{errors[field] && (
									<p
										id={errorId}
										className="text-destructive-ink mt-1 text-sm"
									>
										{errors[field]}
									</p>
								)}
							</div>
						);
					})}
					<Button
						type="submit"
						size="lg"
						className="w-full"
						disabled={isSubmitting}
					>
						{isSubmitting ? (
							<Loader2 className="animate-spin" aria-hidden />
						) : (
							<SendHorizontal aria-hidden />
						)}
						{t("contacts.form.submit")}
					</Button>
					{status !== "idle" && (
						<p
							aria-live="polite"
							className={cn(
								"rounded-md border px-3 py-2 text-sm",
								STATUS_STYLE[status],
							)}
						>
							{t(`contacts.form.${status}`)}
						</p>
					)}
				</form>
			</Card>
		</Reveal>
	);
}
