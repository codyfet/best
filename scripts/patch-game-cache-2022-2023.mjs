import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CACHE_DIR = join(ROOT, 'cache');
const UA = 'RatingYearInReview/1.0 (personal project; contact: codyfet@mail.ru) node/22';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
  return res.json();
}

function stripHtml(html) {
  return html
    .replace(/<sup[^>]*>[\s\S]*?<\/sup>/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/&#32;|\s+/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .trim();
}

async function infoboxFields(wikiTitle) {
  const url = new URL('https://en.wikipedia.org/w/api.php');
  url.searchParams.set('action', 'parse');
  url.searchParams.set('page', wikiTitle);
  url.searchParams.set('prop', 'text');
  url.searchParams.set('redirects', '1');
  url.searchParams.set('format', 'json');
  url.searchParams.set('formatversion', '2');
  const data = await getJson(url);
  const html = data.parse?.text ?? '';
  const out = {};
  for (const field of ['Developer', 'Genre', 'Release']) {
    const m = html.match(new RegExp(`<th[^>]*>\\s*${field}[^<]*</th>\\s*<td[^>]*>([\\s\\S]*?)</td>`, 'i'));
    out[field] = m ? stripHtml(m[1]).slice(0, 120) : null;
  }
  return out;
}

async function ruExtract(query) {
  const url = new URL('https://ru.wikipedia.org/w/api.php');
  url.searchParams.set('action', 'query');
  url.searchParams.set('generator', 'search');
  url.searchParams.set('gsrsearch', query);
  url.searchParams.set('gsrlimit', '1');
  url.searchParams.set('prop', 'extracts');
  url.searchParams.set('exintro', '1');
  url.searchParams.set('explaintext', '1');
  url.searchParams.set('redirects', '1');
  url.searchParams.set('format', 'json');
  url.searchParams.set('formatversion', '2');
  const data = await getJson(url);
  const page = data.query?.pages?.[0];
  return page ? `[${page.title}] ${(page.extract || '').replace(/\s+/g, ' ').slice(0, 220)}` : '(ничего)';
}

const infoboxTitles = [
  'God of War (2018 video game)',
  'The Binding of Isaac: Rebirth',
  'The Quarry (video game)',
  'F1 2021 (video game)',
  'It Takes Two (video game)',
];
console.log('== INFOBOX ==');
for (const t of infoboxTitles) {
  const f = await infoboxFields(t);
  console.log(`${t}: dev=${f.Developer} | genre=${f.Genre} | rel=${f.Release}`);
  await sleep(900);
}

const ruQueries = [
  ['game-it-takes-two-video-game', 'It Takes Two игра'],
  ['game-life-is-strange-true-colors', 'Life Is Strange True Colors'],
  ['game-murdered-soul-suspect', 'Murdered Soul Suspect'],
  ['game-the-binding-of-isaac-rebirth', 'Binding of Isaac'],
  ['game-stray-video-game', 'Stray игра 2022'],
];
console.log('\n== RU candidates ==');
for (const [slug, q] of ruQueries) {
  console.log(`${slug} «${q}» →`, await ruExtract(q));
  await sleep(1000);
}

console.log('\n== current ruPlot stray ==');
const stray = JSON.parse(readFileSync(join(CACHE_DIR, 'game-stray-video-game.json'), 'utf8'));
console.log((stray.ruPlot || 'NULL').slice(0, 220));
console.log('stray dev=', stray.developer, 'genre=', stray.genre, 'year=', stray.year);