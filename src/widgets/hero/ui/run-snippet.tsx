import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Play } from "lucide-react";
import { getDebugLogSnapshot, logEvent } from "@/shared/lib";
import { Button } from "@/shared/ui";
import { PROFILE } from "../model/profile";

/** `caio.run()`: escreve um resumo no terminal fixo. */
export function RunSnippet() {
	const { t } = useTranslation();
	const [ran, setRan] = useState(false);
	const announceTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
	useEffect(() => () => clearTimeout(announceTimer.current), []);
	const values = {
		name: PROFILE.name,
		role: t("hero.role"),
		company: PROFILE.company,
		stack: PROFILE.stack.join(", "),
	};

	const run = () => {
		// esvazia e preenche de novo para o leitor de tela reanunciar; cliques em rajada geram um só anúncio
		setRan(false);
		clearTimeout(announceTimer.current);
		announceTimer.current = setTimeout(() => setRan(true), 150);
		const lines = [
			values.name,
			`${values.role} @ ${values.company}`,
			values.stack,
			t("hero.run.cv"),
		];
		// Cliques repetidos não repetem o resumo enquanto ele ainda estiver à vista no terminal
		// (outros eventos podem entrar entre um clique e outro).
		if (getDebugLogSnapshot().lines.slice(-6).some((line) => line.message === lines.at(-1))) return;
		lines.forEach((line) => logEvent("INFO", line));
	};

	return (
		<>
			<code aria-hidden="true" className="font-mono text-xs text-fg-muted">
				caio.run()
			</code>
			<Button variant="outline" size="sm" onClick={run}>
				<Play aria-hidden />
				Run
			</Button>
			{/* o terminal é aria-hidden: o resultado é anunciado aqui */}
			<span role="status" className="sr-only">
				{ran && t("hero.run.announce", values)}
			</span>
		</>
	);
}
