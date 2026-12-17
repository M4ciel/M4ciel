// Compara dois conjuntos de prints gerados por `npm run shots`, pixel a pixel.
//
// Uso: node scripts/diff-shots.mjs <baseline> <novo> [--threshold 0.1]
//   <baseline> e <novo> são nomes de pasta em .shots (SHOTS_NAME) ou caminhos.
//
// Itera a UNIÃO dos arquivos dos dois lados e sai com código 1 se:
//   - algum conjunto estiver vazio (ou a pasta não existir);
//   - algum arquivo existir só de um lado;
//   - as dimensões de uma imagem forem diferentes;
//   - algum pixel diferir (acima do threshold do pixelmatch).
// Para cada imagem com pixels diferentes grava um diff em .shots/diff/<novo>/.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";

const args = process.argv.slice(2);
const thresholdIdx = args.indexOf("--threshold");
const threshold = thresholdIdx >= 0 ? Number(args[thresholdIdx + 1]) : 0.1;
const positional = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--threshold");

if (positional.length < 2 || Number.isNaN(threshold)) {
	console.error("Uso: node scripts/diff-shots.mjs <baseline> <novo> [--threshold 0.1]");
	process.exit(2);
}

const resolveDir = (name) => (existsSync(name) ? name : join(".shots", name));
const [baseDir, newDir] = positional.map(resolveDir);
const diffRoot = join(".shots", "diff", positional[1]);

const pngs = (dir) =>
	existsSync(dir)
		? readdirSync(dir, { recursive: true })
				.map((f) => String(f).replaceAll("\\", "/"))
				.filter((f) => f.endsWith(".png"))
		: [];

const baseFiles = pngs(baseDir);
const newFiles = pngs(newDir);

let failed = false;
const fail = (msg) => {
	console.error(`ERRO: ${msg}`);
	failed = true;
};

if (baseFiles.length === 0) fail(`nenhum PNG em ${baseDir}`);
if (newFiles.length === 0) fail(`nenhum PNG em ${newDir}`);
if (failed) process.exit(1);

const baseSet = new Set(baseFiles);
const newSet = new Set(newFiles);
const all = [...new Set([...baseFiles, ...newFiles])].sort();
const rows = [];

for (const rel of all) {
	if (!baseSet.has(rel)) {
		rows.push({ rel, pct: 100, note: "só no novo" });
		fail(`${rel} existe só em ${newDir}`);
		continue;
	}
	if (!newSet.has(rel)) {
		rows.push({ rel, pct: 100, note: "só no baseline" });
		fail(`${rel} existe só em ${baseDir}`);
		continue;
	}
	const a = PNG.sync.read(readFileSync(join(baseDir, rel)));
	const b = PNG.sync.read(readFileSync(join(newDir, rel)));
	if (a.width !== b.width || a.height !== b.height) {
		rows.push({ rel, pct: 100, note: `tamanho ${a.width}x${a.height} → ${b.width}x${b.height}` });
		fail(`${rel} tem dimensões diferentes`);
		continue;
	}
	const diff = new PNG({ width: a.width, height: a.height });
	const count = pixelmatch(a.data, b.data, diff.data, a.width, a.height, { threshold });
	const pct = (count / (a.width * a.height)) * 100;
	rows.push({ rel, pct, note: `${count} px` });
	if (count > 0) {
		failed = true;
		const out = join(diffRoot, rel);
		mkdirSync(join(out, ".."), { recursive: true });
		writeFileSync(out, PNG.sync.write(diff));
	}
}

console.log("| Imagem | Diferença | Detalhe |");
console.log("| --- | ---: | --- |");
for (const r of rows) console.log(`| ${r.rel} | ${r.pct.toFixed(3)}% | ${r.note} |`);
const worst = rows.reduce((m, r) => Math.max(m, r.pct), 0);
console.log(`\nMaior diferença: ${worst.toFixed(3)}% (threshold ${threshold}); ${rows.length} imagens.`);
process.exit(failed ? 1 : 0);
