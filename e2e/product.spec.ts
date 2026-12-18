import { expect, test, type Page } from "@playwright/test";
import { mockGithub } from "./helpers";

const stop = (page: Page) => page.getByRole("button", { name: "Stop" });
const title = (page: Page) => page.getByRole("heading", { level: 1, name: "Software that gets shipped." });
const run = (page: Page) => page.locator("#hero").getByRole("button", { name: "Run" });

test.beforeEach(async ({ page }) => {
	await mockGithub(page);
});

test("Run compila com etapas reais, abre #/run, e o voltar do navegador devolve o editor", async ({ page }) => {
	const errors: string[] = [];
	page.on("pageerror", (error) => errors.push(error.message));
	await page.goto("./");
	await run(page).click();
	await run(page).click();
	const terminal = page.getByTestId("debug-terminal");
	await expect(terminal).toContainText("$ caio build --target product");
	await expect(terminal).toContainText(/chunk\s+pages\/product\s+\d+ms/);
	await expect(terminal).toContainText(/github repos\s+\d+\s+\d+ms/);
	await expect(terminal).toContainText(/experience 7 · techs 16/);
	expect(await terminal.getByText("$ caio build").count()).toBe(1);
	await expect(page).toHaveURL(/#\/run$/);
	await expect(title(page)).toBeVisible();
	await expect(terminal).toHaveCount(0);
	await expect(page.getByTestId("run-transition")).toHaveCount(0);
	await expect(page).toHaveTitle("Caio v8.0 · Caio Maciel");
	await expect(stop(page)).toBeInViewport();

	await page.goBack();
	await expect(run(page)).toBeFocused();
	await expect(title(page)).toHaveCount(0);
	await expect(page).toHaveTitle("Caio Maciel · Software Engineer");
	await expect(page.locator("html")).not.toHaveAttribute("data-force-motion");
	expect(errors).toEqual([]);
});

test("Run anima mesmo com movimento reduzido e oferece desligar; Stop volta", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await page.goto("./");
	await run(page).click();
	await expect(title(page)).toBeVisible();
	await expect(page.locator(".product")).toHaveAttribute("data-motion", "on");
	await expect(page.locator(".p-marquee__track")).not.toHaveCSS("animation-duration", "1e-05s");
	await page.getByRole("button", { name: "no animations" }).click();
	await expect(page.locator(".product")).toHaveAttribute("data-motion", "off");
	await expect(page.locator(".p-marquee__track")).toHaveCSS("animation-name", "none");
	await stop(page).click();
	await expect(run(page)).toBeVisible();
	await expect(page).not.toHaveURL(/#\/run/);
});

test("entrada direta em #/run respeita o sistema e Stop não sai do site", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await page.goto("./#/run");
	await expect(title(page)).toBeVisible();
	await expect(page.locator(".product")).toHaveAttribute("data-motion", "off");
	await page.getByRole("button", { name: "enable animations" }).click();
	await expect(page.locator(".product")).toHaveAttribute("data-motion", "on");
	await stop(page).click();
	await expect(page.locator("#hero")).toBeVisible();
	await expect(page).toHaveURL(/\/M4ciel\/$/);
});

test("âncoras do editor seguem funcionando e o chunk do produto só baixa quando pedido", async ({ page }) => {
	const requests: string[] = [];
	page.on("request", (request) => requests.push(request.url()));
	await page.goto("./");
	await page.evaluate(() => (window.location.hash = "#about"));
	await expect(page.locator("#about h2")).toBeInViewport();
	await expect(page.locator(".product")).toHaveCount(0);
	expect(requests.filter((url) => /product-page/.test(url))).toEqual([]);
});

test("shell: contadores reais, barra de monitoramento, PT e sem rolagem lateral", async ({ page }) => {
	await page.goto("./#/run");
	await expect(page.locator(".p-counters")).toContainText("+8");
	await expect(page.locator(".p-counters")).toContainText("16");
	await expect(page.getByTestId("monitor-section")).toHaveText("Home");
	await expect(page.getByTestId("monitor-time")).toContainText(/0:0[1-9]/);
	await page.getByRole("button", { name: /^PT,/ }).click();
	await expect(page.getByRole("heading", { level: 1, name: "Software que sai do papel." })).toBeVisible();
	for (const width of [360, page.viewportSize()!.width]) {
		await page.setViewportSize({ width, height: 800 });
		expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
		const box = (await stop(page).boundingBox())!;
		expect(box.x + box.width).toBeLessThanOrEqual(width);
	}
});

test("recursos, benchmarks com a empresa certa e integrações", async ({ page }) => {
	await page.goto("./#/run");
	await expect(page.locator(".p-card")).toHaveCount(6);
	const benchmarks = page.locator("#p-benchmarks li");
	await expect(benchmarks).toHaveCount(4);
	for (const [value, company] of [["-10h", "Datahub"], ["-50%", "Avod Tech"], ["+10%", "ioasys · Suvinil"], ["-30%", "ioasys · Suvinil"]]) {
		await expect(benchmarks.filter({ hasText: value })).toContainText(company);
	}
	await expect(page.locator(".p-ring li")).toHaveCount(16);
});

test("pipeline: o scroll troca a demonstração (desktop) e vira lista no celular", async ({ page }, testInfo) => {
	await page.goto("./#/run");
	const section = page.locator("#p-pipeline");
	if (testInfo.project.name === "mobile") {
		await expect(section).toHaveAttribute("data-pinned", "false");
		await expect(section.locator(".p-demo")).toHaveCount(3);
		return;
	}
	await expect(section).toHaveAttribute("data-pinned", "true");
	const signal = section.locator(".p-demo__signal");
	const at = (fraction: number) =>
		section.evaluate((el, f) => {
			const top = el.getBoundingClientRect().top + window.scrollY;
			window.scrollTo({ top: top + (el.clientHeight - window.innerHeight) * f, behavior: "instant" });
		}, fraction);
	await at(0.05);
	await expect(signal).toContainText("1M+");
	await at(0.5);
	await expect(signal).toContainText("180+");
	await at(0.95);
	await expect(signal).toContainText("90s");
});

test("changelog: 7 versões, v8.0 é a John Deere; no desktop o scroll anda para o lado", async ({ page }, testInfo) => {
	await page.goto("./#/run");
	const releases = page.locator(".p-release");
	await expect(releases).toHaveCount(7);
	await expect(releases.first()).toContainText("v8.0");
	await expect(releases.first()).toContainText("John Deere");
	await expect(releases.last()).toContainText("v2.0");
	const section = page.locator("#p-changelog");
	if (testInfo.project.name === "mobile") {
		await expect(section).toHaveAttribute("data-pinned", "false");
		return;
	}
	await section.evaluate((el) => {
		const top = el.getBoundingClientRect().top + window.scrollY;
		window.scrollTo({ top: top + el.clientHeight - window.innerHeight, behavior: "instant" });
	});
	await expect(releases.last()).toBeInViewport();
});

test("apps: carrossel com teclado e pausa no desktop, faixa no celular", async ({ page }, testInfo) => {
	await page.goto("./#/run");
	const section = page.locator("#p-apps");
	await section.scrollIntoViewIfNeeded();
	if (testInfo.project.name === "mobile") {
		await expect(section.locator(".p-apps__strip li")).not.toHaveCount(0);
		return;
	}
	const position = page.getByTestId("carousel-position");
	await section.getByRole("button", { name: "Pause" }).click();
	const before = Number((await position.innerText()).split("/")[0]);
	const total = Number((await position.innerText()).split("/")[1]);
	await section.getByRole("button", { name: "Next project" }).press("ArrowRight");
	await expect(position).toHaveText(`${(before % total) + 1} / ${total}`);
	await expect(section.locator("li[data-offset='0'] a").first()).toBeVisible();
});

for (const [name, status, body, text] of [
	["erro", 500, "x", "We couldn't load the projects"],
	["vazio", 200, "[]", "No projects found"],
] as const) {
	test(`apps: estado de ${name}`, async ({ page }) => {
		await page.route("https://api.github.com/users/*/repos*", (route) =>
			route.fulfill({ status, contentType: "application/json", body }),
		);
		await page.goto("./#/run");
		await expect(page.locator("#p-apps")).toContainText(text, { timeout: 15_000 });
	});
}

test("contato: formulário valida sem enviar, CV e redes, título e descrição", async ({ page }) => {
	const posts: string[] = [];
	page.on("request", (request) => request.method() === "POST" && posts.push(request.url()));
	await page.goto("./#/run");
	const contact = page.locator("#p-contact");
	await contact.getByRole("button", { name: "Send message" }).click();
	await expect(contact).toContainText("Please");
	expect(posts).toEqual([]);
	for (const link of await contact.locator("a[download]").all()) {
		const response = await page.request.get((await link.getAttribute("href"))!);
		expect(response.ok()).toBe(true);
	}
	await expect(contact.locator("a[download]")).toHaveCount(2);
	await expect(contact.getByRole("link", { name: "LinkedIn" })).toHaveAttribute("href", /linkedin/);
	await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /Caio v8\.0/);
	await page.getByRole("button", { name: "Back to the editor" }).click();
	await expect(page.locator("#hero")).toBeVisible();
	await expect(page.locator('meta[name="description"]')).not.toHaveAttribute("content", /v8\.0/);
});

test("teclado: pular para o conteúdo, foco visível e sem armadilha até o rodapé", async ({ page }, testInfo) => {
	test.skip(testInfo.project.name === "mobile", "teclado é coberto no desktop");
	await page.goto("./#/run");
	await expect(page.locator("#p-title")).toBeFocused();
	await page.locator(".p-skip").focus();
	await expect(page.locator(".p-skip")).toBeInViewport();
	await page.keyboard.press("Enter");
	await expect(page.locator("#p-title")).toBeFocused();
	const back = page.getByRole("button", { name: "Back to the editor" });
	let reached = false;
	for (let i = 0; i < 90 && !reached; i++) {
		await page.keyboard.press("Tab");
		reached = await back.evaluate((el) => el === document.activeElement);
	}
	expect(reached).toBe(true);
	await expect(back).toBeInViewport();
	expect(await page.locator("h1").count()).toBe(1);
});

for (const width of [360, 390, 768]) {
	test(`${width}px: sem rolagem lateral, changelog e pipeline na vertical`, async ({ page }, testInfo) => {
		test.skip(testInfo.project.name === "mobile", "define a própria largura");
		await page.setViewportSize({ width, height: 800 });
		await page.goto("./#/run");
		await expect(page.locator("#p-pipeline")).toHaveAttribute("data-pinned", "false");
		await expect(page.locator("#p-changelog")).toHaveAttribute("data-pinned", "false");
		const height = await page.evaluate(() => document.documentElement.scrollHeight);
		for (let y = 0; y < height; y += 700) {
			await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
			expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
		}
	});
}
