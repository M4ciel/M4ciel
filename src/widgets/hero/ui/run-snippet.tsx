import { useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Play, X } from "lucide-react";
import { cn, requestRun } from "@/shared/lib";
import { Button } from "@/shared/ui";
import { useRunInvite } from "../model/use-run-invite";
import "./run-invite.css";

/** `▶ Run`: compila o site para a versão produto (ver `#/run`). */
export function RunSnippet() {
	const { t } = useTranslation();
	const [ran, setRan] = useState(false);
	const invite = useRunInvite();
	const inviteId = useId();
	const button = useRef<HTMLButtonElement>(null);

	const run = () => {
		invite.dismiss();
		setRan(true);
		requestRun();
	};
	const close = () => {
		invite.dismiss();
		button.current?.focus();
	};

	return (
		<>
			<code aria-hidden="true" className="font-mono text-xs text-fg-muted">
				caio.run()
			</code>
			<span className="relative inline-flex" onKeyDown={(event) => event.key === "Escape" && invite.visible && close()}>
				<Button
					ref={button}
					id="caio-run"
					variant="outline"
					size="sm"
					onClick={run}
					aria-describedby={invite.visible ? inviteId : undefined}
					className={cn(invite.visible && "run-invite-pulse border-brand")}
				>
					<Play aria-hidden />
					Run
				</Button>
				{invite.visible && (
					<span data-testid="run-invite" className="run-invite rounded-md border border-brand bg-surface py-1.5 pr-1 pl-2.5 shadow-lift">
						<span id={inviteId} className="py-0.5 font-mono text-[0.6875rem] leading-4 text-brand-ink">
							{t("hero.run.invite")}
						</span>
						<button
							type="button"
							onClick={close}
							aria-label={t("hero.run.dismiss")}
							className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded text-fg-muted outline-none hover:text-fg focus-visible:ring-2 focus-visible:ring-ring"
						>
							<X aria-hidden className="size-3.5" />
						</button>
					</span>
				)}
			</span>
			{/* o terminal é aria-hidden: o que está acontecendo é anunciado aqui */}
			<span role="status" className="sr-only">
				{ran && t("hero.run.announce")}
			</span>
		</>
	);
}
