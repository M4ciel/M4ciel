import type { QueryClient } from "@tanstack/react-query";
import i18n from "@/shared/i18n";
import { isMotionOn, logEvent } from "@/shared/lib";
import { projectsQuery } from "@/entities/project";
import { TECH_COUNT } from "@/entities/tech";

/** Quanto esperar pelos dados antes de seguir sem eles. */
const DATA_TIMEOUT_MS = 4000;
/** Pausa entre as linhas, só para dar para ler. Não entra nos tempos informados. */
const READ_MS = 260;

const pause = () => new Promise((resolve) => setTimeout(resolve, isMotionOn() ? READ_MS : 0));

/**
 * "Build" da versão produto: as etapas são trabalho de verdade (baixar o chunk,
 * buscar os projetos) e os tempos são medidos. Retorna `false` se não deu para
 * carregar a página.
 */
export async function runBuild(loadPage: () => Promise<unknown>, queryClient: QueryClient) {
	let work = 0;
	const measure = async <T>(task: () => Promise<T>) => {
		const start = performance.now();
		const result = await task();
		const ms = Math.round(performance.now() - start);
		work += ms;
		return { result, ms };
	};

	logEvent("INFO", "$ caio build --target product");
	await pause();
	try {
		const { ms } = await measure(loadPage);
		logEvent("OK", `chunk   pages/product  ${ms}ms`);
	} catch {
		logEvent("ERROR", "chunk   pages/product  failed");
		return false;
	}
	await pause();
	let timeout: ReturnType<typeof setTimeout> | undefined;
	try {
		const { result, ms } = await measure(() =>
			Promise.race([
				queryClient.ensureQueryData(projectsQuery),
				new Promise<never>((_, reject) => {
					timeout = setTimeout(reject, DATA_TIMEOUT_MS);
				}),
			]),
		);
		logEvent("OK", `data    github repos  ${result.length}  ${ms}ms`);
	} catch {
		logEvent("WARN", "data    github repos  unavailable");
	} finally {
		clearTimeout(timeout);
	}
	await pause();
	const timeline = i18n.t("experience.timeline", { returnObjects: true }) as object;
	logEvent("INFO", `data    experience ${Object.keys(timeline).length} · techs ${TECH_COUNT}`);
	await pause();
	logEvent("OK", `build   caio@8.0 ok  ${work}ms`);
	await pause();
	return true;
}
