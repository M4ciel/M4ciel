import { useCallback, useEffect, useState } from "react";
import { isProductHash } from "@/shared/lib";

export const INVITE_KEY = "caio-run-invite";

/** Também vale sem `localStorage` (modo privado, bloqueado): pelo menos nesta visita. */
let seen = false;

function wasSeen() {
	try {
		return seen || localStorage.getItem(INVITE_KEY) !== null;
	} catch {
		return seen;
	}
}

function markSeen() {
	seen = true;
	try {
		localStorage.setItem(INVITE_KEY, "1");
	} catch {
		// sem armazenamento: fica só em memória
	}
}

// quem já entra pela versão compilada não precisa do convite
if (isProductHash()) markSeen();

/** Convite para o Run: só na primeira visita, até ser fechado ou usado. */
export function useRunInvite() {
	const [visible, setVisible] = useState(() => !wasSeen());
	const dismiss = useCallback(() => setVisible(false), []);

	useEffect(() => {
		if (!visible) return;
		markSeen();
		const onHash = () => isProductHash() && dismiss();
		window.addEventListener("hashchange", onHash);
		return () => window.removeEventListener("hashchange", onHash);
	}, [visible, dismiss]);

	return { visible, dismiss };
}
