import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ruSearch, ruPage, plotFromExtract, articleRelevant, sleep } from './ru-wiki-lib.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DATA_DIR = join(ROOT, 'data');
const CACHE_DIR = join(ROOT, 'cache');

function cacheYears(imdbId) {
  const path = join(CACHE_DIR, `${imdbId}.json`);
  if (!existsSync(path)) return null;
  const y = JSON.parse(readFileSync(path, 'utf8')).Year;
  const n = parseInt(String(y).slice(0, 4), 10);
  if (!Number.isFinite(n)) return null;
  return [String(n - 1), String(n), String(n + 1)];
}

function cacheTitle(imdbId) {
  const path = join(CACHE_DIR, `${imdbId}.json`);
  if (!existsSync(path)) return null;
  return JSON.parse(readFileSync(path, 'utf8')).Title || null;
}

async function findPlot(ruTitle, imdbId, years) {
  const candidates = [...new Set([...(await ruSearch(ruTitle)).slice(0, 2), `${ruTitle} (фильм)`])];
  await sleep(900);
  for (const title of candidates) {
    const page = await ruPage(title);
    await sleep(900);
    if (!page?.extract) continue;
    if (!(await articleRelevant(page.extract, page.qid, imdbId, years))) continue;
    const plot = plotFromExtract(page.extract);
    if (plot) return { plot, article: title };
  }
  return null;
}

const leftovers = [];
const filled = [];

for (const file of readdirSync(DATA_DIR).filter((f) => f.endsWith('.json')).sort()) {
  const yearData = JSON.parse(readFileSync(join(DATA_DIR, file), 'utf8'));
  for (const item of yearData.items) {
    if (item.type !== 'movie' || item.ruPlot) continue;
    const years = cacheYears(item.imdbId);
    let result = await findPlot(item.ruTitle, item.imdbId, years);
    if (!result) {
      const enTitle = cacheTitle(item.imdbId);
      if (enTitle) result = await findPlot(enTitle, item.imdbId, years);
    }
    if (result) {
      item.ruPlot = result.plot;
      writeFileSync(join(DATA_DIR, file), JSON.stringify(yearData, null, 2));
      filled.push(`${file}: ${item.ruTitle} ← ${result.article} (${result.plot.length} симв.)`);
      console.log(`OK ${file}: ${item.ruTitle} ← ${result.article} (${result.plot.length})`);
    } else {
      leftovers.push(`${file}: ${item.ruTitle} (${item.imdbId})`);
      console.log(`LEFT ${file}: ${item.ruTitle}`);
    }
  }
}

console.log('\n== filled ==');
for (const f of filled) console.log('  ' + f);
console.log('\n== leftovers ==');
for (const l of leftovers) console.log('  ' + l);
console.log(`\nитого: заполнено ${filled.length}, осталось ${leftovers.length}`);