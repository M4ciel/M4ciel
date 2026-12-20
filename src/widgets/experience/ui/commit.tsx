import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { ChevronDown } from "lucide-react";
import { diffStats, parseDiffLine, shortHash, type ExperienceItem } from "@/entities/experience";
import { cn, logEvent } from "@/shared/lib";
import { Badge, Card } from "@/shared/ui";
import "./commit.css";

const FILE_HEADER = "border-b border-border bg-glass px-3 py-1 font-mono text-xs text-fg-muted";

/** Uma experiência como commit: cabeçalho que abre e fecha o diff. */
export function Commit({ item, period, isHead }: { item: ExperienceItem; period: string; isHead: boolean }) {
	const { t } = useTranslation();
	const [open, setOpen] = useState(isHead);
	const bodyId = useId();
	const hash = shortHash(item.id);
	const { added, removed } = diffStats(item);

	const toggle = () => {
		if (!open) logEvent("DEBUG", `git.show  ${hash}`);
		setOpen(!open);
	};

	return (
		<Card
			className={cn(
				"gap-0 overflow-hidden py-0 transition-colors hover:border-brand/40",
				isHead && "border-brand/60",
			)}
		>
			<h3>
				<button
					type="button"
					aria-expanded={open}
					aria-controls={bodyId}
					onClick={toggle}
					className="flex w-full cursor-pointer flex-col gap-2 px-4 py-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:px-5"
				>
					<span className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-fg-muted">
						<span aria-hidden="true" data-testid="exp-hash" className="text-brand-ink">
							{hash}
						</span>
						{isHead && (
							<span aria-hidden="true" className="rounded border border-brand/50 px-1.5 py-0.5 text-brand-ink">
								HEAD → main
							</span>
						)}
						<span>{period}</span>
						<span data-testid="exp-stats" aria-hidden="true" className="ml-auto flex gap-2 font-semibold">
							<span className="text-brand-ink">+{added}</span>
							<span className="text-destructive-ink">-{removed}</span>
						</span>
					</span>
					<span className="flex items-center justify-between gap-3">
						<span className="text-lg font-semibold tracking-tight text-fg md:text-xl">
							<span aria-hidden="true" className="font-mono text-fg-muted">
								feat:{" "}
							</span>
							{item.role} — {item.company}
						</span>
						<ChevronDown
							aria-hidden="true"
							className={cn("size-5 shrink-0 text-fg-muted transition-transform", open && "rotate-180")}
						/>
					</span>
					<span className="sr-only">
						{added} {t("experience.diff.added")}, {removed} {t("experience.diff.removed")}
					</span>
				</button>
			</h3>

			<div id={bodyId} hidden={!open} data-testid="exp-diff" className="commit-body space-y-3 border-t border-border px-4 py-4 sm:px-5">
				<p className="flex flex-wrap items-center gap-2 font-mono text-xs text-fg-muted">
					<span>{item.location}</span>
					<Badge variant="secondary">{item.badge}</Badge>
				</p>

				{item.files.map((file) => (
					<div key={file.path} className="overflow-hidden rounded-lg border border-border">
						<p className={FILE_HEADER}>{file.path}</p>
						<ul className="text-sm">
							{file.lines.map(parseDiffLine).map((line) => (
								<li
									key={line.sign + line.text}
									data-sign={line.sign}
									className={cn(
										"flex gap-2 px-3 py-1 text-fg",
										line.sign === "+" ? "bg-brand/8" : "bg-destructive-ink/10",
									)}
								>
									<span
										aria-hidden="true"
										className={cn("font-mono select-none", line.sign === "+" ? "text-brand-ink" : "text-destructive-ink")}
									>
										{line.sign}
									</span>
									<span>
										{line.sign === "-" && <span className="sr-only">{t("experience.diff.removedLine")}: </span>}
										{line.text}
									</span>
								</li>
							))}
						</ul>
					</div>
				))}

				{item.metrics.length > 0 && (
					<div data-testid="exp-metrics" className="overflow-hidden rounded-lg border border-brand/40">
						<p className={FILE_HEADER}>{t("experience.diff.metricsFile")}</p>
						<ul>
							{item.metrics.map((metric) => (
								<li key={metric.label} className="flex items-baseline gap-2 bg-brand/20 px-3 py-1.5">
									<span aria-hidden="true" className="font-mono text-sm text-brand-ink select-none">
										+
									</span>
									<span className="font-mono text-xl font-bold text-brand-ink [overflow-wrap:anywhere] sm:text-2xl">
										{metric.value}
									</span>
									<span className="font-mono text-xs text-fg">{metric.label}</span>
								</li>
							))}
						</ul>
					</div>
				)}

				{item.stack.length > 0 && (
					<ul data-testid="exp-stack" className="flex flex-wrap gap-2 pt-1">
						{item.stack.map((tech) => (
							<li key={tech}>
								<Badge variant="outline">{tech}</Badge>
							</li>
						))}
					</ul>
				)}
			</div>
		</Card>
	);
}
