import { useMemo, useState } from "react";
import type { Repo } from "./types";
import { useQuery } from "@tanstack/react-query";
import { logEvent } from "@/shared/lib";

export const ALL_FILTER = "all";

const REPOS_URL = "https://api.github.com/users/M4ciel/repos";
const REPOS_LABEL = "GET api.github.com/users/M4ciel/repos";

const fetchProjects = async (): Promise<Repo[]> => {
	const startedAt = performance.now();
	const elapsed = () => Math.round(performance.now() - startedAt);
	let response: Response;
	try {
		response = await fetch(REPOS_URL);
	} catch (error) {
		logEvent("ERROR", `${REPOS_LABEL}  network error  ${elapsed()}ms`);
		throw error;
	}

	if (!response.ok) {
		logEvent("ERROR", `${REPOS_LABEL}  ${response.status}  ${elapsed()}ms`);
		throw new Error("Failed to fetch repositories from GitHub");
	}
	logEvent("OK", `${REPOS_LABEL}  ${response.status}  ${elapsed()}ms`);

	const payload: unknown = await response.json();

	if (!Array.isArray(payload)) {
		throw new Error("Unexpected GitHub response");
	}

	return (payload as Repo[]).filter((repo: Repo) =>
		repo.topics?.includes("public"),
	);
};

/** Query única dos projetos: a tela e o build da versão produto usam o mesmo cache. */
export const projectsQuery = {
	queryKey: ["github", "repos"],
	queryFn: fetchProjects,
};

export const useProjects = () => {
	const [filter, setFilter] = useState<string>(ALL_FILTER);

	const {
		data: repos = [],
		dataUpdatedAt,
		isLoading,
		isError,
		error,
		refetch,
	} = useQuery<Repo[], Error>(projectsQuery);

	const categories = useMemo(() => {
		const tags = new Set<string>();
		repos.forEach((repo) => {
			repo.topics?.forEach((topic) => {
				if (topic !== "public") tags.add(topic);
			});
		});

		return Array.from(tags);
	}, [repos]);

	const filteredProjects = useMemo(
		() =>
			repos.filter((repo) =>
				filter === ALL_FILTER ? true : repo.topics?.includes(filter),
			),
		[filter, repos],
	);

	return {
		repos: filteredProjects,
		filter,
		setFilter,
		categories,
		isLoading,
		isError,
		error,
		refetch,
		lastUpdatedAt: dataUpdatedAt,
	};
};
