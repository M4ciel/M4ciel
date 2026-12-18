// Gera public/og.png (1200x630). Rodar de novo quando cargo ou foto mudarem: npm run og
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url));
const { hero } = JSON.parse(read("src/shared/i18n/locales/pt/common.json"));
const photo = read("src/shared/config/files/profile.webp").toString("base64");

const html = `<style>
	* { box-sizing: border-box; margin: 0; }
	body { width: 1200px; height: 630px; display: flex; flex-direction: column; background: #09090b; color: #f4f4f5; font-family: system-ui, sans-serif; }
	.mono { font-family: ui-monospace, "DejaVu Sans Mono", monospace; }
	header { display: flex; border-bottom: 1px solid #27272a; font-size: 22px; color: #a1a1aa; }
	header span { padding: 18px 32px; border-right: 1px solid #27272a; }
	header span:first-child { color: #f4f4f5; box-shadow: inset 0 3px #a3e635; }
	main { flex: 1; display: flex; align-items: center; justify-content: space-between; padding: 0 72px; }
	.text { width: 700px; }
	.comment { color: #a3e635; font-size: 26px; }
	h1 { font-size: 88px; line-height: 1; margin: 20px 0; letter-spacing: -2px; }
	h2 { font-size: 36px; font-weight: 500; }
	p { margin-top: 24px; font-size: 25px; line-height: 1.5; color: #a1a1aa; }
	img { width: 300px; height: 400px; object-fit: cover; object-position: 50% 22%; filter: grayscale(1) contrast(1.05); border: 1px solid #3f3f46; border-radius: 14px; }
	footer { padding: 18px 32px; border-top: 1px solid #27272a; font-size: 20px; color: #a1a1aa; }
</style>
<header class="mono"><span>hero.tsx</span><span>experience.log</span><span>projects.ts</span></header>
<main>
	<div class="text">
		<div class="comment mono">${hero.comment}</div>
		<h1>Caio Maciel</h1>
		<h2>${hero.role} · John Deere</h2>
		<p>${hero.summary}</p>
	</div>
	<img src="data:image/webp;base64,${photo}" alt="">
</main>
<footer class="mono">m4ciel.github.io/M4ciel</footer>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html, { waitUntil: "load" });
await page.screenshot({ path: fileURLToPath(new URL("../public/og.png", import.meta.url)) });
await browser.close();
console.log("public/og.png");
