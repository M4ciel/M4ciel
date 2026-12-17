import { test } from "@playwright/test";
import { copyFileSync, mkdirSync } from "node:fs";
import { scrollThrough, shotsDir } from "./helpers";

test.use({ video: "on" });

test("vídeo: scroll da página inteira", async ({ page }, testInfo) => {
	const dir = shotsDir(testInfo.project.name);
	await page.goto("./");
	await page.waitForLoadState("networkidle");
	await page.waitForTimeout(1500);
	await scrollThrough(page, 700);
	await page.waitForTimeout(1000);

	const video = page.video();
	await page.close();
	if (video) {
		mkdirSync(dir, { recursive: true });
		copyFileSync(await video.path(), `${dir}/scroll.webm`);
	}
});
