import { useEffect, useState } from "react";
import { Button } from "@/shared/ui";
import { ArrowUp } from "lucide-react";
import { useTranslation } from "react-i18next";

const ScrollToTopButton = () => {
	const { t } = useTranslation();
	const [isVisible, setIsVisible] = useState(false);
	const [progress, setProgress] = useState(0);

	useEffect(() => {
		const handleScroll = () => {
			const scrolled = window.scrollY;
			const docHeight =
				document.documentElement.scrollHeight - window.innerHeight;
			const ratio = docHeight > 0 ? scrolled / docHeight : 0;
			setProgress(Math.min(Math.max(ratio, 0), 1));
			setIsVisible(scrolled > 400);
		};

		handleScroll();
		window.addEventListener("scroll", handleScroll, { passive: true });
		return () => window.removeEventListener("scroll", handleScroll);
	}, []);

	const smoothScrollToTop = () => {
		const duration = 700;
		const start = window.scrollY;
		const distance = -start;
		let startTime: number | null = null;
		const easeInOutCubic = (t: number) =>
			t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

		const animationStep = (currentTime: number) => {
			if (startTime === null) startTime = currentTime;
			const progressTime = Math.min(
				(currentTime - startTime) / duration,
				1,
			);
			const eased = easeInOutCubic(progressTime);
			window.scrollTo({ top: start + distance * eased });
			if (progressTime < 1) {
				requestAnimationFrame(animationStep);
			}
		};

		requestAnimationFrame(animationStep);
	};

	if (!isVisible) {
		return null;
	}

	return (
		<div className="fixed right-4 bottom-[calc(var(--terminal-h)+1rem)] z-50 md:right-6">
			{/* anel de progresso da leitura */}
			<div
				className="rounded-xl p-px shadow-lift"
				style={{
					backgroundImage: `conic-gradient(var(--brand) ${progress * 360}deg, var(--border-strong) 0deg)`,
				}}
			>
				<Button
					onClick={smoothScrollToTop}
					size="icon"
					className="size-11 rounded-[11px] bg-surface text-fg hover:bg-surface-hover"
					aria-label={t("navbar.backToTop")}
				>
					<ArrowUp aria-hidden />
				</Button>
			</div>
		</div>
	);
};

export default ScrollToTopButton;
