import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ruSearch, ruPage, plotFromExtract, articleRelevant, sleep } from './ru-wiki-lib.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const JOBS = [
  {
    file: '2021.json',
    map: {
      tt9174582: ['Голяк (телесериал)'],
      tt10919420: ['Игра в кальмара'],
      tt12516676: ['Чики (телесериал)'],
      tt9059760: ['Нормальные люди'],
      tt2802850: ['Фарго (телесериал)'],
      tt9561862: ['Любовь. Смерть. Роботы'],
      tt12235718: ['Зов ада'],
      tt16492666: ['Шекер (сериал)'],
      tt10834220: ['Каштановый человечек'],
    },
  },
  {
    file: '2020.json',
    map: {
      tt6040674: ['Трагедия в Уэйко (мини-сериал)'],
      tt1883092: ['Наши матери, наши отцы'],
      tt5056196: ['Уловка-22 (мини-сериал)'],
      tt9446688: ['Мне это не нравится'],
      tt12437986: ['Водоворот (сериал)'],
      tt5753856: ['Тьма (телесериал)'],
    },
  },
];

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

for (const job of JOBS) {
  const FILE = join(ROOT, 'data', job.file);
  const yearData = JSON.parse(readFileSync(FILE, 'utf8'));
  let changed = false;
  for (const item of yearData.items) {
    if (item.type !== 'series' || item.ruPlot) continue;
    const titles = job.map[item.imdbId] ?? [];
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
          console.log(`OK ${job.file} ${item.ruTitle} ← ${title} (${plot.length})`);
          break;
        }
      }
      if (item.ruPlot) break;
    }
    if (!item.ruPlot && relevantExtract) {
      item.ruPlot = leadOf(relevantExtract);
      changed = true;
      console.log(`OK ${job.file} ${item.ruTitle} ← лид (${item.ruPlot.length})`);
    }
    if (!item.ruPlot) console.log(`LEFT ${item.ruTitle}`);
  }
  if (changed) writeFileSync(FILE, JSON.stringify(yearData, null, 2));
}
console.log('готово');