import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ruSearch, ruPage, plotFromExtract, articleRelevant, sleep } from './ru-wiki-lib.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FILE = join(ROOT, 'data', '2026.json');

const MAP = {
  tt24512268: ['Лихие (сериал)', 'Лихие'],
  tt28751684: ['Папины дочки. Новые', 'Папины дочки'],
  tt10919420: ['Игра в кальмара', 'Squid Game'],
};

const yearData = JSON.parse(readFileSync(FILE, 'utf8'));
let changed = false;
for (const item of yearData.items) {
  if (item.type !== 'series' || item.ruPlot) continue;
  const titles = MAP[item.imdbId] ?? [];
  for (const t of titles) {
    const candidates = [...new Set([...(await ruSearch(t)).slice(0, 2), t])];
    for (const title of candidates) {
      const page = await ruPage(title);
      await sleep(900);
      if (!page?.extract) continue;
      if (!(await articleRelevant(page.extract, page.qid, item.imdbId, null))) continue;
      const plot = plotFromExtract(page.extract);
      if (plot) {
        item.ruPlot = plot;
        changed = true;
        console.log(`OK ${item.ruTitle} ← ${title} (${plot.length})`);
        break;
      }
    }
    if (item.ruPlot) break;
  }
  if (!item.ruPlot) console.log(`LEFT ${item.ruTitle}`);
}
if (changed) writeFileSync(FILE, JSON.stringify(yearData, null, 2));
console.log('готово');