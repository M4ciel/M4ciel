import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import type { ExperienceItem } from "@/entities/experience";

/** Notas da versão: tudo o que foi feito, num `<dialog>` nativo (Esc fecha e o foco volta). */
export function ReleaseNotes({ item, version, onClose }: { item: ExperienceItem; version: string; onClose: () => void }) {
	const { t } = useTranslation();
	const ref = useRef<HTMLDialogElement>(null);

	useEffect(() => {
		const dialog = ref.current;
		if (dialog && !dialog.open) dialog.showModal();
	}, []);

	return (
		<dialog
			ref={ref}
			className="p-notes"
			aria-labelledby="p-notes-title"
			onClose={onClose}
			// clique no fundo (fora do conteúdo) fecha
			onClick={(event) => event.target === ref.current && ref.current?.close()}
		>
			<div className="p-notes__body">
				<p className="p-kicker">
					{version} · {item.company} · {item.location}
				</p>
				<h3 id="p-notes-title">{item.role}</h3>
				<p>{item.context}</p>
				<ul>
					{item.achievements.map((achievement) => (
						<li key={achievement}>{achievement}</li>
					))}
				</ul>
				<button type="button" className="p-button p-button--primary" onClick={() => ref.current?.close()}>
					{t("product.changelog.close")}
				</button>
			</div>
		</dialog>
	);
}
