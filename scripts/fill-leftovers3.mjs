import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ruSearch, ruPage, plotFromExtract, articleRelevant, sleep } from './ru-wiki-lib.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DATA_DIR = join(ROOT, 'data');
const CACHE_DIR = join(ROOT, 'cache');

const MAP = {
  tt1386703: ['Вспомнить всё (фильм, 2012)', 'Вспомнить всё (фильм)'],
  tt1462667: ['Outrage', 'Аутрейдж', 'Беспредел (фильм, 2010)'],
};

function cacheYears(imdbId) {
  const path = join(CACHE_DIR, `${imdbId}.json`);
  if (!existsSync(path)) return null;
  const y = JSON.parse(readFileSync(path, 'utf8')).Year;
  const n = parseInt(String(y).slice(0, 4), 10);
  if (!Number.isFinite(n)) return null;
  return [String(n - 1), String(n), String(n + 1)];
}

for (const file of readdirSync(DATA_DIR).filter((f) => f.endsWith('.json')).sort()) {
  const yearData = JSON.parse(readFileSync(join(DATA_DIR, file), 'utf8'));
  for (const item of yearData.items) {
    if (item.type !== 'movie' || item.ruPlot) continue;
    const titles = MAP[item.imdbId];
    if (!titles) continue;
    const years = cacheYears(item.imdbId);
    for (const title of titles) {
      const page = await ruPage(title);
      await sleep(900);
      if (!page?.extract) continue;
      if (!(await articleRelevant(page.extract, page.qid, item.imdbId, years))) continue;
      const plot = plotFromExtract(page.extract);
      if (plot) {
        item.ruPlot = plot;
        writeFileSync(join(DATA_DIR, file), JSON.stringify(yearData, null, 2));
        console.log(`OK ${file}: ${item.ruTitle} ← ${title} (${plot.length})`);
        break;
      }
    }
    if (!item.ruPlot) console.log(`LEFT ${file}: ${item.ruTitle}`);
  }
}