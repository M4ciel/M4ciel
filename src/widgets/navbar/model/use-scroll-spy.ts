import { useCallback, useEffect, useRef, useState } from "react";

/** Segurança: se o scroll programático não avisar que terminou, destrava sozinho. */
const LOCK_TIMEOUT_MS = 1500;

/**
 * Scroll-spy: devolve o id da seção "atual" (a última, na ordem do DOM, cujo
 * topo já passou de 40% da altura da janela; no fim da página, a última seção,
 * que pode nunca chegar aos 40% por causa do terminal fixo).
 *
 * `lock(id)` fixa a aba durante o smooth scroll de um clique, para o spy não a
 * sobrescrever com as seções atravessadas; `unlock()` libera (ou o usuário
 * rolar por conta própria: wheel/touch/teclado).
 */
export function useScrollSpy(ids: readonly string[]) {
	const [active, setActive] = useState<string>(ids[0]);
	const locked = useRef(false);
	const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

	const unlock = useCallback(() => {
		locked.current = false;
		clearTimeout(timer.current);
	}, []);

	const lock = useCallback(
		(id: string) => {
			locked.current = true;
			clearTimeout(timer.current);
			timer.current = setTimeout(unlock, LOCK_TIMEOUT_MS);
			setActive(id);
		},
		[unlock],
	);

	useEffect(() => {
		let frame = 0;

		const compute = () => {
			frame = 0;
			if (locked.current) return;
			const elements = ids
				.map((id) => document.getElementById(id))
				.filter((element): element is HTMLElement => element !== null)
				.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
			if (elements.length === 0) return;

			const root = document.documentElement;
			const atEnd =
				window.scrollY > 0 && window.scrollY + window.innerHeight >= root.scrollHeight - 2;
			const line = window.innerHeight * 0.4;
			let current = elements[0].id;
			for (const element of elements) {
				if (element.getBoundingClientRect().top <= line) current = element.id;
			}
			setActive(atEnd ? elements[elements.length - 1].id : current);
		};

		const schedule = () => {
			frame ||= requestAnimationFrame(compute);
		};

		compute();
		window.addEventListener("scroll", schedule, { passive: true });
		window.addEventListener("resize", schedule);
		window.addEventListener("wheel", unlock, { passive: true });
		window.addEventListener("touchstart", unlock, { passive: true });
		window.addEventListener("keydown", unlock);
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener("scroll", schedule);
			window.removeEventListener("resize", schedule);
			window.removeEventListener("wheel", unlock);
			window.removeEventListener("touchstart", unlock);
			window.removeEventListener("keydown", unlock);
		};
	}, [ids, unlock]);

	return { active, lock, unlock };
}
