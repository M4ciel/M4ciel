import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Play } from "lucide-react";
import { requestRun } from "@/shared/lib";
import { Button } from "@/shared/ui";

/** `▶ Run`: compila o site para a versão produto (ver `#/run`). */
export function RunSnippet() {
	const { t } = useTranslation();
	const [ran, setRan] = useState(false);

	const run = () => {
		setRan(true);
		requestRun();
	};

	return (
		<>
			<code aria-hidden="true" className="font-mono text-xs text-fg-muted">
				caio.run()
			</code>
			<Button id="caio-run" variant="outline" size="sm" onClick={run}>
				<Play aria-hidden />
				Run
			</Button>
			{/* o terminal é aria-hidden: o que está acontecendo é anunciado aqui */}
			<span role="status" className="sr-only">
				{ran && t("hero.run.announce")}
			</span>
		</>
	);
}
