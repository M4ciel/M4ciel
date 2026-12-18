import { expect, test } from "@playwright/test";
import { relativeTime } from "../src/widgets/hero/model/relative-time";
import { mockGithub } from "./helpers";

/** ISO de `days` dias atrás (o "último push" depende da idade). */
const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();

const repo = (name: string, pushed_at: string, id = 0) => ({
	id,
	name,
	description: "",
	language: "TypeScript",
	html_url: "https://github.com/M4ciel",
	topics: ["public"],
	pushed_at,
});

test.beforeEach(async ({ page }) => {
	await mockGithub(page);
	await page.goto("./");
});

test("guias: valores medidos, decorativas, plenas no load e discretas depois", async ({ page }) => {
	const guides = page.getByTestId("name-guides");
	const overlay = guides.locator(".name-guides__margin");
	const { width, height } = await page
		.locator("#hero h1")
		.evaluate((el: HTMLElement) => ({ width: el.offsetWidth, height: el.offsetHeight }));
	await expect(page.getByTestId("guides-size")).toHaveText(`${width} × ${height}`);
	await expect(overlay).toHaveCSS("opacity", "1");
	await expect(overlay).toHaveCSS("opacity", "0.3", { timeout: 6000 });
	await expect(page.locator("#hero h1")).toHaveAccessibleName("Caio Maciel");
});

test("sem overflow horizontal, inclusive em 320px", async ({ page }) => {
	for (const width of [320, page.viewportSize()!.width]) {
		await page.setViewportSize({ width, height: 844 });
		await expect(page.getByTestId("guides-size")).toBeAttached();
		const overflow = await page.evaluate(() =>
			Math.max(
				...[...document.querySelectorAll("#hero *:not(canvas)")].map(
					(el) => el.getBoundingClientRect().right,
				),
			) - document.documentElement.clientWidth,
		);
		expect(overflow).toBeLessThanOrEqual(0);
	}
});

test("abas da foto: teclado, mesma altura e perfil em json", async ({ page }) => {
	const webp = page.getByRole("tab", { name: "profile.webp" });
	const json = page.getByRole("tab", { name: "profile.json" });
	const frame = page.locator("#hero [role='tablist'] + div");
	await expect(webp).toHaveAttribute("aria-selected", "true");
	const before = (await frame.boundingBox())!.height;

	await webp.focus();
	await page.keyboard.press("ArrowRight");
	await expect(json).toBeFocused();
	await expect(json).toHaveAttribute("aria-selected", "true");
	const panel = page.getByRole("tabpanel");
	for (const value of ["Caio Maciel", "John Deere", "2018", '["Node", "NestJS", "React", "Python"]']) {
		await expect(panel).toContainText(value);
	}
	expect((await frame.boundingBox())!.height).toBe(before);
	expect(await panel.evaluate((el) => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(0);
	await page.keyboard.press("Home");
	await expect(webp).toBeFocused();
});

test("a foto ganha cor no hover", async ({ page }, testInfo) => {
	test.skip(testInfo.project.name === "mobile", "sem hover no toque");
	const photo = page.locator("#hero img[alt='Caio Maciel']");
	await expect(photo).toHaveCSS("filter", /grayscale\(1\)|grayscale\(100%\)/);
	await photo.hover();
	await expect(photo).toHaveCSS("filter", /grayscale\(0\)|grayscale\(0%\)/);
});

test("último push ignora o repositório do próprio site", async ({ page }) => {
	const repos = [
		["M4ciel", daysAgo(1)],
		["outro-repo", daysAgo(5)],
	].map(([name, pushed_at], id) => ({
		id,
		name,
		description: "",
		language: "TypeScript",
		html_url: "https://github.com/M4ciel",
		topics: ["public"],
		pushed_at,
	}));
	await page.route("https://api.github.com/users/*/repos*", (route) => route.fulfill({ json: repos }));
	await page.evaluate(() => localStorage.clear());
	await page.reload({ waitUntil: "networkidle" });
	await expect(page.getByTestId("last-push")).toContainText("outro-repo");
	await expect(page.getByTestId("last-push")).not.toContainText("M4ciel");
});

test("Run escreve no terminal uma vez e anuncia o resultado", async ({ page }) => {
	const terminal = page.getByTestId("debug-terminal");
	const run = page.locator("#hero").getByRole("button", { name: "Run" });
	await run.click();
	await run.click();
	await run.click();
	const summary = terminal.getByText("Software Engineer @ John Deere");
	await expect(summary).toHaveCount(1);
	await expect(terminal).toContainText("Node, NestJS, React, Python");
	await expect(page.locator("#hero [role='status']")).toContainText("Software Engineer at John Deere");
});

test("GitHub e LinkedIn no hero com as URLs do footer", async ({ page }) => {
	for (const name of ["GitHub", "LinkedIn"]) {
		const href = await page.locator("footer").getByRole("link", { name }).getAttribute("href");
		await expect(page.locator("#hero").getByRole("link", { name })).toHaveAttribute("href", href!);
	}
});

test("último push vem dos repositórios já buscados, sem request extra", async ({ page }) => {
	await page.route("https://api.github.com/users/*/repos*", (route) =>
		route.fulfill({ json: [repo("recente", daysAgo(3))] }),
	);
	await page.evaluate(() => localStorage.clear());
	// sai da página do beforeEach para contar só as requisições de um carregamento
	await page.goto("about:blank");
	let requests = 0;
	page.on("request", (request) => request.url().includes("api.github.com") && requests++);
	await page.goto("./", { waitUntil: "networkidle" });
	await expect(page.getByTestId("last-push")).toContainText("recente");
	expect(requests).toBeLessThanOrEqual(1);
});

for (const [days, shown] of [[89, true], [91, false]] as const) {
	test(`último push de ${days} dias atrás ${shown ? "aparece" : "não aparece"}`, async ({ page }) => {
		await page.route("https://api.github.com/users/*/repos*", (route) =>
			route.fulfill({ json: [repo("projeto", daysAgo(days))] }),
		);
		await page.evaluate(() => localStorage.clear());
		await page.reload({ waitUntil: "networkidle" });
		await expect(page.locator("#projects h3").first()).toContainText("projeto");
		await expect(page.getByTestId("last-push")).toHaveCount(shown ? 1 : 0);
	});
}

test("sem dados de repositórios, o último push não aparece", async ({ page }) => {
	await page.route("https://api.github.com/users/*/repos*", (route) => route.fulfill({ status: 500, body: "x" }));
	await page.evaluate(() => localStorage.clear());
	await page.reload({ waitUntil: "networkidle" });
	await expect(page.locator("#hero")).toContainText("available for projects");
	await expect(page.getByTestId("last-push")).toHaveCount(0);
});

test("Run reanuncia nos cliques seguintes, uma vez por rajada", async ({ page }) => {
	const run = page.locator("#hero").getByRole("button", { name: "Run" });
	const status = page.locator("#hero [role='status']");
	await run.click();
	await expect(status).toContainText("Summary written");
	await status.evaluate((el) => {
		const seen: string[] = [];
		(window as unknown as { seen: string[] }).seen = seen;
		new MutationObserver(() => seen.push(el.textContent ? "texto" : "vazio")).observe(el, {
			childList: true,
			characterData: true,
			subtree: true,
		});
	});
	await run.click();
	await run.click();
	await expect(status).toContainText("Summary written");
	const seen = await page.evaluate(() => (window as unknown as { seen: string[] }).seen);
	expect(seen.filter((entry) => entry === "texto")).toHaveLength(seen.filter((entry) => entry === "vazio").length);
	expect(seen.at(-1)).toBe("texto");
});

test("relativeTime devolve null para data inválida", () => {
	expect(relativeTime(new Date("ontem"), "pt")).toBeNull();
	expect(relativeTime(new Date("2026-01-12T00:00:00Z"), "en", Date.parse("2026-01-15T00:00:00Z"))).toBe("3 days ago");
});

for (const [name, dates, shown] of [
	["todas inválidas", ["não é data", ""], false],
	["inválida e válida", ["não é data", daysAgo(5)], true],
] as const) {
	test(`pushed_at malformado (${name}) não derruba o hero`, async ({ page }) => {
		const errors: string[] = [];
		page.on("pageerror", (error) => errors.push(error.message));
		const repos = dates.map((pushed_at, id) => ({
			id,
			name: `repo-${id}`,
			description: "",
			language: "TypeScript",
			html_url: "https://github.com/M4ciel",
			topics: ["public"],
			pushed_at,
		}));
		await page.route("https://api.github.com/users/*/repos*", (route) => route.fulfill({ json: repos }));
		await page.evaluate(() => localStorage.clear());
		await page.reload({ waitUntil: "networkidle" });
		await expect(page.locator("#projects h3").first()).toContainText("repo-");
		await expect(page.locator("#hero h1")).toBeVisible();
		const lastPush = page.getByTestId("last-push");
		if (shown) await expect(lastPush).toContainText("repo-1");
		else await expect(lastPush).toHaveCount(0);
		expect(errors).toEqual([]);
	});
}
