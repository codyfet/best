import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ruSearch, ruPage, plotFromExtract, articleRelevant, sleep } from './ru-wiki-lib.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const MAP = {
  tt5753856: ['Тьма (телесериал)'],
  tt6257970: ['The End of the F***ing World'],
  tt2085059: ['Чёрное зеркало (телесериал)'],
  tt5290382: ['Охотник за разумом'],
  tt2049116: ['Гоморра (телесериал)', 'Гоморра'],
  tt3581932: ['И никого не стало (телесериал, 2015)'],
  tt4574334: ['Очень странные дела'],
  tt1475582: ['Шерлок (телесериал)', 'Шерлок'],
  tt3647998: ['Табу (сериал)', 'Табу'],
  tt0475784: ['Мир дикого запада'],
  tt2802850: ['Фарго (телесериал)'],
  tt2356777: ['Настоящий детектив'],
  tt1733785: ['Мост (телесериал, Швеция — Дания)', 'Мост'],
  tt0120756: ['Моби Дик (телесериал)', 'Моби Дик'],
};

const FILES = ['2018.json', '2017.json', '2016.json', '2015.json', '2014.json'];

function leadOf(extract) {
  const cut = extract.indexOf('\n==');
  let lead = (cut > 0 ? extract.slice(0, cut) : extract).split('\n').join(' ').replace(/\s+/g, ' ').trim();
  if (lead.length > 800) {
    const head = lead.slice(0, 800);
    const last = head.lastIndexOf('. ');
    lead = last > 400 ? head.slice(0, last + 1) : head;
  }
  return lead;
}

for (const file of FILES) {
  const FILE = join(ROOT, 'data', file);
  const yearData = JSON.parse(readFileSync(FILE, 'utf8'));
  let changed = false;
  for (const item of yearData.items) {
    if (item.type !== 'series' || item.ruPlot) continue;
    const titles = MAP[item.imdbId] ?? [];
    let relevantExtract = null;
    for (const t of titles) {
      const candidates = [...new Set([...(await ruSearch(t)).slice(0, 2), t])];
      for (const title of candidates) {
        const page = await ruPage(title);
        await sleep(900);
        if (!page?.extract) continue;
        if (!(await articleRelevant(page.extract, page.qid, item.imdbId, null))) continue;
        relevantExtract = page.extract;
        const plot = plotFromExtract(page.extract);
        if (plot) {
          item.ruPlot = plot;
          changed = true;
          console.log(`OK ${file} ${item.ruTitle} ← ${title} (${plot.length})`);
          break;
        }
      }
      if (item.ruPlot) break;
    }
    if (!item.ruPlot && relevantExtract) {
      item.ruPlot = leadOf(relevantExtract);
      changed = true;
      console.log(`OK ${file} ${item.ruTitle} ← лид (${item.ruPlot.length})`);
    }
    if (!item.ruPlot) console.log(`LEFT ${file} ${item.ruTitle}`);
  }
  if (changed) writeFileSync(FILE, JSON.stringify(yearData, null, 2));
}
console.log('готово');