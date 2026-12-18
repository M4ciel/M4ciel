export interface Repo {
	id: number;
	name: string;
	description: string;
	language: string;
	html_url: string;
	pushed_at?: string;
	homepage?: string;
	topics?: string[];
	stargazers_count?: number;
}
