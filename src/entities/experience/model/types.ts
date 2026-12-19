export type ExperienceMetric = {
	value: string;
	label: string;
};

export type ExperiencePeriod = {
	/** Data no formato `dd/mm/aaaa`. */
	start: string;
	/** `null` = cargo atual. */
	end: string | null;
};

/** Um "arquivo" do diff. Cada linha começa com `+ ` (incluída) ou `- ` (removida). */
export type ExperienceFile = {
	path: string;
	lines: string[];
};

export type ExperienceItem = {
	id: string;
	company: string;
	role: string;
	badge: string;
	period: ExperiencePeriod;
	location: string;
	context: string;
	achievements: string[];
	metrics: ExperienceMetric[];
	stack: string[];
	files: ExperienceFile[];
};
