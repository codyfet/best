import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const CACHE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'cache');
const UA = 'RatingYearInReview/1.0 (personal project; contact: codyfet@mail.ru) node/22';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const targets = [
  'game-robocop-rogue-city.json',
  'game-alan-wake.json',
  'game-hot-wheels-unleashed.json',
  'game-astro-bot.json',
  'game-enter-the-gungeon.json',
  'game-cuphead.json',
  'game-five-nights-at-freddy-s-security-breach.json',
  'game-lego-horizon-adventures.json',
];

for (const f of targets) {
  const d = JSON.parse(readFileSync(join(CACHE_DIR, f), 'utf8'));
  console.log(`\n=== ${d.wikiTitle} (${d.year}) ===`);
  console.log(`разработчик: ${d.developer} | жанр: ${d.genre} | обложка: ${d.coverUrl ? 'да' : 'НЕТ'}`);
  console.log(`ruPlot: ${(d.ruPlot ?? '(НЕТ)').slice(0, 180)}`);
}

// Инфобоксы en.wikipedia для игр без разработчика/жанра
for (const title of ['Astro Bot', 'Alan Wake']) {
  const url = new URL('https://en.wikipedia.org/w/api.php');
  for (const [k, v] of Object.entries({
    action: 'parse', page: title, prop: 'wikitext', redirects: '1',
    format: 'json', formatversion: '2',
  })) url.searchParams.set(k, v);
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  const d = await res.json();
  const wt = d.parse?.wikitext ?? '';
  const lines = wt.split('\n').filter((l) => /^\s*\|\s*(developer|publisher|genre)\s*=/i.test(l));
  console.log(`\n=== инфобокс en.wiki «${title}» ===`);
  console.log(lines.slice(0, 6).join('\n') || '(не найдено)');
  await sleep(1000);
}

// Wikidata: что нашлось по этим названиям
for (const q of ['Astro Bot', 'Alan Wake']) {
  const url = new URL('https://www.wikidata.org/w/api.php');
  for (const [k, v] of Object.entries({
    action: 'wbsearchentities', search: q, language: 'en', limit: '3', type: 'item',
    format: 'json', formatversion: '2',
  })) url.searchParams.set(k, v);
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  const d = await res.json();
  console.log(`\n=== Wikidata «${q}» ===`);
  console.log((d.search ?? []).map((s) => `${s.id} ${s.label}`).join(' | ') || '(ничего)');
  await sleep(1000);
}