import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { Tech } from "@/entities/tech";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/shared/ui";

type CaseStudy = {
	title: string;
	project: string;
	summary: string;
	impact: string;
	metrics: string;
	timeframe: string;
};

const FIELDS = ["summary", "impact", "metrics", "timeframe"] as const;

/** Painel lateral com o estudo de caso de uma tecnologia. */
export function TechCaseSheet({ tech, children }: { tech: Tech; children: ReactNode }) {
	const { t } = useTranslation();
	const labels = t("techs.caseLabels", { returnObjects: true }) as Record<string, string>;
	const study = t(`techs.cases.${tech.caseKey}`, { returnObjects: true }) as CaseStudy;

	return (
		<Sheet>
			<SheetTrigger asChild>{children}</SheetTrigger>
			<SheetContent
				side="right"
				className="w-full gap-0 overflow-y-auto border-l border-border bg-bg/95 pb-6 text-fg backdrop-blur-md sm:max-w-xl"
			>
				<div className="flex items-center gap-4 border-b border-border px-6 py-6">
					<span className="flex size-14 shrink-0 items-center justify-center rounded-lg border border-border bg-glass">
						<img src={tech.image} alt="" className="size-10 rounded bg-white/90 object-contain p-1" />
					</span>
					<div>
						<p className="font-mono text-xs text-fg-muted">{tech.badge}</p>
						<SheetTitle className="text-2xl font-semibold text-fg">{tech.name}</SheetTitle>
						<SheetDescription className="text-sm text-fg-muted">{study.title}</SheetDescription>
					</div>
				</div>
				<dl className="space-y-3 px-6 py-6">
					<div className="glass rounded-lg p-4">
						<dt className="label-mono text-brand-ink">{labels.project}</dt>
						<dd className="mt-2 text-base text-fg">{study.project}</dd>
					</div>
					{FIELDS.map((field) => (
						<div key={field} className="glass rounded-lg p-4">
							<dt className="label-mono text-brand-ink">{labels[field]}</dt>
							<dd className="mt-2 text-base text-fg">{study[field]}</dd>
						</div>
					))}
				</dl>
			</SheetContent>
		</Sheet>
	);
}
