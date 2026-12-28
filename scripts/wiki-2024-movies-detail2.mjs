const UA = 'RatingYearInReview/1.0 (personal project; contact: codyfet@mail.ru) node/22';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function wiki(params) {
  const url = new URL('https://ru.wikipedia.org/w/api.php');
  url.searchParams.set('format', 'json');
  url.searchParams.set('formatversion', '2');
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function wd(params) {
  const url = new URL('https://www.wikidata.org/w/api.php');
  url.searchParams.set('format', 'json');
  url.searchParams.set('formatversion', '2');
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

// 1. Солнцепёк (фильм): интро статьи
const sol = await wiki({
  action: 'query', titles: 'Солнцепёк (фильм)', prop: 'extracts',
  explaintext: '1', redirects: '1',
});
const solPage = sol.query?.pages?.[0];
console.log('=== Солнцепёк (фильм) ===');
console.log((solPage?.extract ?? '(статьи нет)').slice(0, 600));

await sleep(1000);

// 2. Майор (фильм, 2013): ищем статью и Wikidata → IMDb
const maj = await wiki({
  action: 'query', list: 'search', srsearch: 'Майор фильм 2013 Быков Каннский', srlimit: '6',
});
console.log('\nПоиск «Майор» :', (maj.query?.search ?? []).map((x) => x.title).join(' | ') || '(ничего)');

await sleep(1000);

const majWd = await wd({
  action: 'wbsearchentities', search: 'Майор фильм 2013', language: 'ru', limit: '5', type: 'item',
});
console.log('Wikidata «Майор»:', (majWd.search ?? []).map((x) => `${x.id} ${x.label} — ${x.description ?? ''}`).join('\n') || '(ничего)');
const majQid = majWd.search?.[0]?.id;
if (majQid) {
  await sleep(1000);
  const e = await wd({ action: 'wbgetentities', ids: majQid, props: 'claims' });
  const claims = e.entities?.[majQid]?.claims ?? {};
  const imdb = (claims.P345 ?? []).map((c) => c.mainsnak?.datavalue?.value).filter(Boolean);
  console.log('IMDb (P345):', imdb.join(', ') || '(нет)');
}

await sleep(1000);

// 3. Дочь: список статей с «Дочь (фильм»
const doch = await wiki({
  action: 'query', list: 'search', srsearch: 'Дочь (фильм', srlimit: '10',
});
console.log('\nПоиск «Дочь (фильм»:', (doch.query?.search ?? []).map((x) => x.title).join(' | ') || '(ничего)');

await sleep(1000);

// 4. Coup de chance в OMDb
import { OMDB_API_KEY } from './omdb-key.mjs';
const url = new URL('https://www.omdbapi.com/');
url.searchParams.set('i', 'tt15140278');
url.searchParams.set('apikey', OMDB_API_KEY);
const omdbRes = await fetch(url);
const omdb = await omdbRes.json();
console.log('\nOMDb tt15140278:', omdb.Title, `(${omdb.Year})`, '|', omdb.Director);