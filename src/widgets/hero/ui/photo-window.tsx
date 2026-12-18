import { Fragment, useId, useRef, useState, type KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/shared/lib";
import { PROFILE } from "../model/profile";
import ProfileImage from "../assets/profile.webp";
import ProfileImageSm from "../assets/profile-sm.webp";

const TABS = ["webp", "json"] as const;
type Tab = (typeof TABS)[number];

/** "Janela" de editor do hero: a foto e o mesmo perfil como código. */
export function PhotoWindow() {
	const { t } = useTranslation();
	const [selected, setSelected] = useState<Tab>("webp");
	const id = useId();
	const tabRefs = useRef<Partial<Record<Tab, HTMLButtonElement | null>>>({});

	// Padrão WAI-ARIA de abas: setas, Home e End movem e selecionam.
	const onKeyDown = (event: KeyboardEvent) => {
		const index = TABS.indexOf(selected);
		const next = {
			ArrowRight: TABS[(index + 1) % TABS.length],
			ArrowLeft: TABS[(index + TABS.length - 1) % TABS.length],
			Home: TABS[0],
			End: TABS[TABS.length - 1],
		}[event.key];
		if (!next) return;
		event.preventDefault();
		setSelected(next);
		tabRefs.current[next]?.focus();
	};

	const profile = {
		name: PROFILE.name,
		role: t("hero.role"),
		company: PROFILE.company,
		since: PROFILE.since,
		stack: PROFILE.stack,
	};
	const entries = Object.entries(profile);

	return (
		<div className="order-first mx-auto w-full max-w-sm lg:mx-0 overflow-hidden rounded-xl border border-border-strong bg-surface shadow-glow lg:order-none lg:max-w-[20rem]">
			<div role="tablist" aria-label={t("hero.photoSource")} className="flex border-b border-border bg-glass">
				{TABS.map((tab) => (
					<button
						key={tab}
						ref={(element) => {
							tabRefs.current[tab] = element;
						}}
						type="button"
						role="tab"
						id={`${id}-tab-${tab}`}
						aria-controls={`${id}-panel-${tab}`}
						aria-selected={selected === tab}
						tabIndex={selected === tab ? 0 : -1}
						onClick={() => setSelected(tab)}
						onKeyDown={onKeyDown}
						className={cn(
							"cursor-pointer border-r border-border px-4 py-2 font-mono text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
							selected === tab ? "text-fg shadow-[inset_0_-2px_var(--brand)]" : "text-fg-muted hover:text-fg",
						)}
					>
						profile.{tab}
					</button>
				))}
			</div>

			{/* a altura fica no contêiner: as duas abas têm a mesma; abaixo de 1024px a foto é enquadrada do peito para cima */}
			<div className="relative h-56 sm:h-72 lg:aspect-[4/5] lg:h-auto">
				<div
					role="tabpanel"
					id={`${id}-panel-webp`}
					aria-labelledby={`${id}-tab-webp`}
					hidden={selected !== "webp"}
					className="absolute inset-0 overflow-hidden pt-2 lg:pt-0"
				>
					<img
						src={ProfileImage}
						srcSet={`${ProfileImageSm} 480w, ${ProfileImage} 656w`}
						sizes="(min-width: 1024px) 320px, 384px"
						width={656}
						height={875}
						alt={t("hero.altImg")}
						fetchPriority="high"
						decoding="async"
						className="mx-auto h-[142%] w-auto max-w-none grayscale contrast-105 transition-[filter] duration-500 hover:grayscale-0 lg:h-full lg:w-full lg:object-cover lg:object-top"
					/>
				</div>
				<div
					role="tabpanel"
					id={`${id}-panel-json`}
					aria-labelledby={`${id}-tab-json`}
					hidden={selected !== "json"}
					// sem controles dentro: o painel recebe foco (e permite rolar em telas baixas)
					tabIndex={0}
					className="absolute inset-0 overflow-auto px-4 py-2 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset lg:py-4"
				>
					<pre className="font-mono text-[0.6875rem] leading-4 whitespace-pre-wrap text-fg-muted lg:text-xs lg:leading-6">
						{"{\n"}
						{entries.map(([key, value], index) => (
							<Fragment key={key}>
								{"  "}
								<span className="text-brand-ink">"{key}"</span>
								{": "}
								<span className="text-fg">
									{Array.isArray(value)
										? `[${value.map((item) => JSON.stringify(item)).join(", ")}]`
										: JSON.stringify(value)}
								</span>
								{index < entries.length - 1 ? ",\n" : "\n"}
							</Fragment>
						))}
						{"}"}
					</pre>
				</div>
			</div>
		</div>
	);
}
