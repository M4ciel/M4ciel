import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { setMotion, useMotion } from "@/shared/lib";

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/** Seção que cruza o meio da tela (elementos com `data-product-section`). */
function useCurrentSection() {
	const [id, setId] = useState("p-home");

	useEffect(() => {
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) if (entry.isIntersecting) setId(entry.target.id);
			},
			{ rootMargin: "-50% 0px -50% 0px" },
		);
		document.querySelectorAll("[data-product-section]").forEach((section) => observer.observe(section));
		return () => observer.disconnect();
	}, []);

	return id;
}

/** No lugar do terminal: dados reais da visita e o controle de animações. */
export function MonitorBar() {
	const { t } = useTranslation();
	const motion = useMotion();
	const section = useCurrentSection();
	const [seconds, setSeconds] = useState(0);

	useEffect(() => {
		const start = Date.now();
		const timer = setInterval(() => setSeconds(Math.floor((Date.now() - start) / 1000)), 1000);
		return () => clearInterval(timer);
	}, []);

	return (
		<div className="p-monitor">
			<span className="p-monitor__dot" aria-hidden="true" />
			<span data-testid="monitor-section">{t(`product.sections.${section.slice(2)}`)}</span>
			<span aria-hidden="true">·</span>
			<span data-testid="monitor-time">
				{clock(seconds)} <span className="p-monitor__label">{t("product.monitor.onPage")}</span>
			</span>
			<button type="button" className="p-monitor__motion" onClick={() => setMotion(!motion)}>
				{t(motion ? "product.monitor.motionOff" : "product.monitor.motionOn")}
			</button>
		</div>
	);
}
