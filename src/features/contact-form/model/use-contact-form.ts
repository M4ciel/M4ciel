import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { logEvent } from "@/shared/lib";

export type ContactFormFields = {
	name: string;
	email: string;
	message: string;
};

export type FormStatus = "idle" | "success" | "error" | "missingEndpoint";

const initialFormState: ContactFormFields = { name: "", email: "", message: "" };

/** Estado, validação e envio do formulário de contato. */
export function useContactForm() {
	const { t } = useTranslation();
	const [formData, setFormData] = useState<ContactFormFields>(initialFormState);
	const [errors, setErrors] = useState<Partial<ContactFormFields>>({});
	const [status, setStatus] = useState<FormStatus>("idle");
	const [isSubmitting, setIsSubmitting] = useState(false);
	const formEndpoint = import.meta.env.VITE_CONTACT_FORM_ENDPOINT;

	const handleChange = (field: keyof ContactFormFields, value: string) => {
		setFormData((prev) => ({ ...prev, [field]: value }));
		setErrors((prev) => ({ ...prev, [field]: "" }));
		setStatus("idle");
	};

	const validateForm = () => {
		const newErrors: Partial<ContactFormFields> = {};
		if (formData.name.trim().length < 2) {
			newErrors.name = t("contacts.form.validation.name");
		}
		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		if (!emailRegex.test(formData.email.trim())) {
			newErrors.email = t("contacts.form.validation.email");
		}
		if (formData.message.trim().length < 10) {
			newErrors.message = t("contacts.form.validation.message");
		}
		return newErrors;
	};

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const validationErrors = validateForm();
		setErrors(validationErrors);

		if (Object.keys(validationErrors).length > 0) {
			// Só a contagem de campos inválidos: nunca o conteúdo digitado.
			logEvent("WARN", `form.invalid  ${Object.keys(validationErrors).length} fields`);
			return;
		}

		if (!formEndpoint) {
			setStatus("missingEndpoint");
			// A instrução técnica vai só para o console; o visitante vê a mensagem genérica.
			console.warn("Formulário de contato desativado: defina VITE_CONTACT_FORM_ENDPOINT.");
			logEvent("WARN", "POST /contact  skipped (unavailable)");
			return;
		}

		setIsSubmitting(true);
		const startedAt = performance.now();
		const elapsed = () => Math.round(performance.now() - startedAt);
		let logged = false;

		try {
			const response = await fetch(formEndpoint, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					Accept: "application/json",
				},
				body: JSON.stringify(formData),
			});

			if (!response.ok) {
				logged = true;
				logEvent("ERROR", `POST /contact  ${response.status}  ${elapsed()}ms`);
				throw new Error("Failed to submit form");
			}

			logEvent("OK", `POST /contact  ${response.status}  ${elapsed()}ms`);
			setStatus("success");
			setFormData(initialFormState);
		} catch (error) {
			console.error(error);
			if (!logged) logEvent("ERROR", `POST /contact  network error  ${elapsed()}ms`);
			setStatus("error");
		} finally {
			setIsSubmitting(false);
		}
	};

	return { formData, errors, status, isSubmitting, handleChange, handleSubmit };
}
