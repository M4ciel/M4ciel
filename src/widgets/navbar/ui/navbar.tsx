import { Menu } from "lucide-react";
import { useState, type MouseEvent } from "react";
import { useTranslation } from "react-i18next";
import { LanguageSwitcher } from "@/features/language-switcher";
import { logEvent } from "@/shared/lib";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/shared/ui";
import { NAV_ITEMS } from "../model/nav-items";
import { ScrollProgress } from "./scroll-progress";
import { useScrollSpy } from "../model/use-scroll-spy";

const NAV_IDS = NAV_ITEMS.map((item) => item.id);
const NAVBAR_OFFSET = 56;

const smoothScrollTo = (
	targetPosition: number,
	duration = 700,
	onDone?: () => void,
) => {
	const start = window.scrollY;
	const distance = targetPosition - start;
	let startTime: number | null = null;
	const easeInOutCubic = (t: number) =>
		t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

	const animationStep = (currentTime: number) => {
		if (startTime === null) startTime = currentTime;
		const progress = Math.min((currentTime - startTime) / duration, 1);
		window.scrollTo({ top: start + distance * easeInOutCubic(progress) });
		if (progress < 1) {
			requestAnimationFrame(animationStep);
		} else {
			onDone?.();
		}
	};

	requestAnimationFrame(animationStep);
};

const tabClass =
	"relative flex h-full items-center px-4 font-mono text-xs whitespace-nowrap text-fg-muted outline-none transition-colors hover:text-fg focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring data-[active=true]:bg-surface data-[active=true]:text-fg after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-brand after:opacity-0 data-[active=true]:after:opacity-100";

const Navbar = () => {
	const { t } = useTranslation();
	const [isMenuOpen, setIsMenuOpen] = useState(false);
	const { active, lock, unlock } = useScrollSpy(NAV_IDS);

	const handleNavClick = (
		event: MouseEvent<HTMLAnchorElement>,
		targetId: string,
	) => {
		event.preventDefault();
		const target = document.getElementById(targetId);
		if (!target) return;
		const targetPosition =
			target.getBoundingClientRect().top + window.scrollY - NAVBAR_OFFSET;
		const startedAt = performance.now();
		lock(targetId);
		smoothScrollTo(targetPosition, 700, () => {
			unlock();
			const ms = Math.round(performance.now() - startedAt);
			logEvent(
				"INFO",
				`nav.click → #${targetId} (smooth scroll ${ms}ms)`,
			);
		});
		setIsMenuOpen(false);
	};

	const tabs = (idPrefix: string) =>
		NAV_ITEMS.map((item) => (
			<a
				key={`${idPrefix}-${item.id}`}
				href={`#${item.id}`}
				aria-label={`${t(item.labelKey)} (${item.file})`}
				aria-current={active === item.id ? "location" : undefined}
				data-active={active === item.id}
				className={tabClass}
				onClick={(event) => handleNavClick(event, item.id)}
			>
				{item.file}
			</a>
		));

	return (
		<nav className="border-border bg-bg/80 text-fg fixed top-0 left-0 z-50 w-full border-b backdrop-blur-md">
			<ScrollProgress />
			<div className="mx-auto flex h-(--nav-h) max-w-screen-2xl items-stretch gap-4 px-4 md:px-6">
				<a
					href="#hero"
					aria-label="m4ciel"
					className="focus-visible:ring-ring flex items-center gap-1 font-mono text-sm font-bold tracking-tight outline-none focus-visible:ring-2"
					onClick={(event) => handleNavClick(event, "hero")}
				>
					m4ciel
					<span
						aria-hidden
						className="cursor-block cursor-block--blink h-[1.1em] w-[0.5em]"
					/>
				</a>

				{/* Abas (desktop) */}
				<div className="ml-2 hidden items-stretch lg:flex">
					{tabs("d")}
				</div>

				<div className="ml-auto flex items-center gap-2">
					<LanguageSwitcher />
					{/* Menu (abaixo de 1024px as sete abas não cabem) */}
					<Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
						<SheetTrigger
							aria-label={t("navbar.menu")}
							className="border-border-strong text-fg-muted hover:text-fg focus-visible:ring-ring flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs transition-colors outline-none focus-visible:ring-2 lg:hidden"
						>
							menu <Menu className="size-3.5" aria-hidden />
						</SheetTrigger>
						<SheetContent
							side="left"
							className="border-border bg-bg/95 text-fg border-r px-0 backdrop-blur-md"
						>
							<SheetTitle className="sr-only">
								{t("navbar.menuTitle")}
							</SheetTitle>
							<span className="mt-8 px-4 font-mono text-sm font-bold">
								m4ciel
							</span>
							<div className="mt-6 flex flex-col [&>a]:h-11 [&>a]:px-4">
								{tabs("m")}
							</div>
						</SheetContent>
					</Sheet>
				</div>
			</div>
		</nav>
	);
};

export default Navbar;
