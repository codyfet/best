import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ruPage, imdbFromQid } from './ru-wiki-lib.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FILE = join(ROOT, 'data', '2025.json');
const TITLE = 'Чёрное зеркало (телесериал)';
const IMDB = 'tt2085059';

const page = await ruPage(TITLE);
if (!page?.extract) throw new Error('пустой extract');
if (page.qid) {
  const pid = await imdbFromQid(page.qid);
  if (pid && pid !== IMDB) throw new Error(`qid ${page.qid} -> ${pid}, ожидался ${IMDB}`);
}
const cut = page.extract.indexOf('\n==');
let lead = (cut > 0 ? page.extract.slice(0, cut) : page.extract).split('\n').join(' ').replace(/\s+/g, ' ').trim();
if (lead.length > 800) {
  const head = lead.slice(0, 800);
  const last = head.lastIndexOf('. ');
  lead = last > 400 ? head.slice(0, last + 1) : head;
}

const yearData = JSON.parse(readFileSync(FILE, 'utf8'));
const item = yearData.items.find((i) => i.type === 'series' && i.imdbId === IMDB);
if (!item) throw new Error('нет элемента сериала в 2025.json');
item.ruPlot = lead;
writeFileSync(FILE, JSON.stringify(yearData, null, 2));
console.log(`OK ${item.ruTitle} ← ${TITLE} (${lead.length})`);
console.log(lead);