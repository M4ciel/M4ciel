import { Download } from "lucide-react";
import type { MouseEvent } from "react";
import { useTranslation } from "react-i18next";
import {
	Badge,
	Button,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
	LineNumbers,
} from "@/shared/ui";
import { CodeTag } from "./code-tag";
import { NameGuides } from "./name-guides";
import ProfileImage from "../assets/profile.webp";
import ProfileImageSm from "../assets/profile-sm.webp";
import PT_DATA_CV from "../assets/files/pt/cv_dados.pdf";
import PT_DEV_CV from "../assets/files/pt/cv_dev.pdf";
import EN_DATA_CV from "../assets/files/en/cv_data.pdf";
import EN_DEV_CV from "../assets/files/en/cv_dev.pdf";

const STACK = ["Node", "NestJS", "React", "Python"] as const;
const LINE_COUNT = 60; // números de linha decorativos (cortados pela altura do hero)

const Hero = () => {
	const { t, i18n } = useTranslation();
	const isPT = i18n.language?.startsWith("pt");
	const dataCv = isPT ? PT_DATA_CV : EN_DATA_CV;
	const devCv = isPT ? PT_DEV_CV : EN_DEV_CV;
	const formattedDate = new Date().toISOString().split("T")[0];

	const scrollToProjects = (event: MouseEvent<HTMLAnchorElement>) => {
		event.preventDefault();
		const target = document.getElementById("projects");
		if (!target) return;
		const targetPosition = target.getBoundingClientRect().top + window.scrollY - 56;
		const duration = 700;
		const start = window.scrollY;
		const distance = targetPosition - start;
		let startTime: number | null = null;
		const easeInOutCubic = (x: number) =>
			x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

		const animationStep = (currentTime: number) => {
			if (startTime === null) startTime = currentTime;
			const progress = Math.min((currentTime - startTime) / duration, 1);
			window.scrollTo({ top: start + distance * easeInOutCubic(progress) });
			if (progress < 1) requestAnimationFrame(animationStep);
		};

		requestAnimationFrame(animationStep);
	};

	return (
		<section
			id="hero"
			// Altura útil = viewport − terminal fixo; fundo liso (sem halos coloridos).
			className="relative flex min-h-[calc(100svh-var(--terminal-h))] flex-col overflow-hidden border-b border-border bg-bg pt-(--nav-h) text-fg"
		>
			{/* Números de linha na margem: decorativos */}
			<LineNumbers
				count={LINE_COUNT}
				data-testid="hero-line-numbers"
				className="pt-[calc(var(--nav-h)+2rem)]"
			/>

			<div className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-3 px-6 py-4 md:gap-6 md:py-10 lg:flex-row lg:items-center lg:justify-between lg:gap-12 lg:pl-24">
				<div className="space-y-2.5 sm:space-y-3 lg:max-w-xl lg:flex-1">
					<p className="font-mono text-sm text-brand-ink">{t("hero.comment")}</p>

					<div>
						<CodeTag>{"<h1>"}</CodeTag>
						<NameGuides>
							{(ref) => (
								<h1
									ref={ref}
									className="m-1.5 flex w-fit items-end gap-2 px-2 py-2 text-[clamp(2rem,10.2vw,2.5rem)] leading-none font-semibold tracking-tight whitespace-nowrap sm:m-2 sm:px-3 sm:text-6xl lg:text-7xl"
								>
									Caio Maciel
									<span
										aria-hidden
										className="cursor-block cursor-block--blink mb-[0.08em] h-[0.8em] w-[0.28em]"
									/>
								</h1>
							)}
						</NameGuides>
						<CodeTag>{"</h1>"}</CodeTag>
					</div>

					<p className="font-mono text-sm text-fg-muted sm:text-base">
						const role = <span className="text-fg">"{t("hero.role")}"</span>;
					</p>

					<div className="space-y-1">
						<CodeTag className="hidden sm:block">{"<br />"}</CodeTag>
						<CodeTag>{"<p>"}</CodeTag>
						<p className="max-w-xl pl-4 text-base text-fg-muted sm:text-lg">{t("hero.summary")}</p>
						<CodeTag>{"</p>"}</CodeTag>
					</div>

					<div className="flex flex-wrap gap-3 pt-1">
						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<Button size="lg">
									<Download aria-hidden />
									{t("hero.cta.cv")}
								</Button>
							</DropdownMenuTrigger>
							<DropdownMenuContent align="start" className="min-w-56">
								<a
									href={dataCv}
									download={`${t("hero.downloadButton.data.file")}_${formattedDate}`}
									target="_blank"
									rel="noreferrer"
								>
									<DropdownMenuItem className="cursor-pointer">
										{t("hero.downloadButton.data.title")}
									</DropdownMenuItem>
								</a>
								<a
									href={devCv}
									download={`${t("hero.downloadButton.dev.file")}_${formattedDate}`}
									target="_blank"
									rel="noreferrer"
								>
									<DropdownMenuItem className="cursor-pointer">
										{t("hero.downloadButton.dev.title")}
									</DropdownMenuItem>
								</a>
							</DropdownMenuContent>
						</DropdownMenu>
						<Button asChild variant="secondary" size="lg">
							<a href="#projects" onClick={scrollToProjects}>
								{t("hero.cta.projects")}
							</a>
						</Button>
					</div>

					<ul className="flex flex-wrap gap-2 pt-1">
						{STACK.map((tech) => (
							<li key={tech}>
								<Badge variant="outline" className="rounded-full px-3 py-1">
									{tech}
								</Badge>
							</li>
						))}
					</ul>
				</div>

				{/* "Janela" de editor com a foto */}
				<div className="order-first mx-auto w-full max-w-sm lg:mx-0 overflow-hidden rounded-xl border border-border-strong bg-surface shadow-soft lg:order-none lg:max-w-[20rem]">
					<div
						aria-hidden="true"
						className="border-b border-border bg-glass px-4 py-2 font-mono text-xs text-fg-muted"
					>
						profile.webp
					</div>
					{/* abaixo de 1024px a foto aparece inteira (sem recorte), centralizada */}
					<div className="h-40 pt-2 sm:h-56 lg:aspect-[4/5] lg:h-auto lg:pt-0">
						<img
							src={ProfileImage}
							srcSet={`${ProfileImageSm} 480w, ${ProfileImage} 656w`}
							sizes="(min-width: 1024px) 320px, 384px"
							width={656}
							height={875}
							alt={t("hero.altImg")}
							fetchPriority="high"
							decoding="async"
							className="h-full w-full object-contain object-bottom grayscale contrast-105 lg:object-cover lg:object-top"
						/>
					</div>
				</div>
			</div>

			<p className="relative mx-auto w-full max-w-6xl px-6 pb-4 font-mono text-xs text-fg-muted lg:pl-24">
				<span aria-hidden="true" className="hidden sm:inline">
					main* · UTF-8 · TypeScript ·{" "}
				</span>
				<span aria-hidden="true" className="mr-1.5 inline-block size-1.5 rounded-full bg-brand" />
				{t("hero.status")}
			</p>
		</section>
	);
};

export default Hero;
