import type { PointerEvent } from "react";
import { useTranslation } from "react-i18next";
import { PROFILE_PHOTO } from "@/shared/config";
import { useInView, useMotion } from "@/shared/lib";

const CHIPS = ["Airflow", "NestJS", "BigQuery", "React", "Golang"];
/** Barras decorativas do painel: não representam dado nenhum. */
const BARS = [38, 62, 46, 78, 55, 90, 70, 100];

/** "Dispositivo" 3D com a foto: inclina com o mouse e flutua quando parado. */
export function Device() {
	const { t } = useTranslation();
	const motion = useMotion();
	const { ref, inView } = useInView<HTMLDivElement>();

	const tilt = (event: PointerEvent<HTMLDivElement>) => {
		if (!motion || event.pointerType === "touch") return;
		const box = event.currentTarget.getBoundingClientRect();
		const x = (event.clientX - box.left) / box.width - 0.5;
		const y = (event.clientY - box.top) / box.height - 0.5;
		event.currentTarget.style.setProperty("--ry", `${(x * 18).toFixed(2)}deg`);
		event.currentTarget.style.setProperty("--rx", `${(-y * 14).toFixed(2)}deg`);
	};
	const reset = (event: PointerEvent<HTMLDivElement>) => {
		event.currentTarget.style.removeProperty("--rx");
		event.currentTarget.style.removeProperty("--ry");
	};

	return (
		<div ref={ref} data-inview={inView} className="p-stage" onPointerMove={tilt} onPointerLeave={reset}>
			<div className="p-float">
				<div className="p-device" data-testid="product-device">
					<div className="p-device__bar" aria-hidden="true">
						<i />
						<i />
						<i />
						<span>caio.app · v8.0</span>
					</div>
					<div className="p-device__screen">
						<img
							src={PROFILE_PHOTO.src}
							width={PROFILE_PHOTO.width}
							height={PROFILE_PHOTO.height}
							alt={t("hero.altImg")}
							className="p-device__photo"
						/>
						<div className="p-device__panel" aria-hidden="true">
							{BARS.map((height, index) => (
								<i key={index} style={{ height: `${height}%`, animationDelay: `${index * 0.16}s` }} />
							))}
						</div>
						<span className="p-device__scan" aria-hidden="true" />
					</div>
				</div>
			</div>
			<ul className="p-chips" aria-hidden="true">
				{CHIPS.map((chip, index) => (
					<li key={chip} className={`p-chip p-chip--${index}`}>
						{chip}
					</li>
				))}
			</ul>
		</div>
	);
}
