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
};
