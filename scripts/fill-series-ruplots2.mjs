import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ruSearch, ruPage, plotFromExtract, articleRelevant, sleep } from './ru-wiki-lib.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const JOBS = [
  {
    file: '2025.json',
    map: {
      tt2085059: ['Чёрное зеркало'],
      tt9174582: ['Голяк (телесериал)', 'Голяк'],
      tt10919420: ['Игра в кальмара'],
    },
  },
  {
    file: '2024.json',
    map: {
      tt9196684: ['Отчий берег'],
      tt28429213: ['Слово пацана. Кровь на асфальте'],
      tt8026264: ['Крылья империи'],
      tt2356777: ['Настоящий детектив'],
    },
  },
];

for (const job of JOBS) {
  const FILE = join(ROOT, 'data', job.file);
  const yearData = JSON.parse(readFileSync(FILE, 'utf8'));
  let changed = false;
  for (const item of yearData.items) {
    if (item.type !== 'series' || item.ruPlot) continue;
    const titles = job.map[item.imdbId] ?? [];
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
          console.log(`OK ${job.file} ${item.ruTitle} ← ${title} (${plot.length})`);
          break;
        }
      }
      if (item.ruPlot) break;
    }
    if (!item.ruPlot) console.log(`LEFT ${item.ruTitle}`);
  }
  if (changed) writeFileSync(FILE, JSON.stringify(yearData, null, 2));
}
console.log('готово');