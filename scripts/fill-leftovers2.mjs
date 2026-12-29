import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ruPage, plotFromExtract, articleRelevant, sleep } from './ru-wiki-lib.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DATA_DIR = join(ROOT, 'data');
const CACHE_DIR = join(ROOT, 'cache');

const MAP = {
  tt0395169: ['Отель «Руанда»'],
  tt0780504: ['Драйв (фильм, 2011)'],
  tt0112641: ['Казино (фильм, 1995)'],
  tt0119250: ['Фейерверк (фильм, 1997)'],
  tt0069068: ['Печки-лавочки'],
  tt6304162: ['Нелюбовь (фильм, 2017)', 'Нелюбовь (фильм, 2016)'],
};

function cacheYears(imdbId) {
  const path = join(CACHE_DIR, `${imdbId}.json`);
  if (!existsSync(path)) return null;
  const y = JSON.parse(readFileSync(path, 'utf8')).Year;
  const n = parseInt(String(y).slice(0, 4), 10);
  if (!Number.isFinite(n)) return null;
  return [String(n - 1), String(n), String(n + 1)];
}

const filled = [];
const still = [];

for (const file of readdirSync(DATA_DIR).filter((f) => f.endsWith('.json')).sort()) {
  const yearData = JSON.parse(readFileSync(join(DATA_DIR, file), 'utf8'));
  for (const item of yearData.items) {
    if (item.type !== 'movie' || item.ruPlot) continue;
    const titles = MAP[item.imdbId];
    if (!titles) continue;
    const years = cacheYears(item.imdbId);
    let plot = null;
    let article = null;
    for (const title of titles) {
      const page = await ruPage(title);
      await sleep(900);
      if (!page?.extract) continue;
      if (!(await articleRelevant(page.extract, page.qid, item.imdbId, years))) continue;
      plot = plotFromExtract(page.extract);
      if (plot) { article = title; break; }
    }
    if (plot) {
      item.ruPlot = plot;
      writeFileSync(join(DATA_DIR, file), JSON.stringify(yearData, null, 2));
      filled.push(`${file}: ${item.ruTitle} ← ${article} (${plot.length})`);
      console.log(`OK ${file}: ${item.ruTitle} ← ${article} (${plot.length})`);
    } else {
      still.push(`${file}: ${item.ruTitle}`);
      console.log(`LEFT ${file}: ${item.ruTitle}`);
    }
  }
}

console.log(`\nитого: заполнено ${filled.length}, пусто ${still.length}`);