import { OMDB_API_KEY } from './omdb-key.mjs';

const UA = 'RatingYearInReview/1.0 (personal project; contact: codyfet@mail.ru) node/22';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
  return res.json();
}

async function omdbId(id) {
  const url = new URL('https://www.omdbapi.com/');
  url.searchParams.set('i', id);
  url.searchParams.set('apikey', OMDB_API_KEY);
  const data = await getJson(url);
  if (data.Error) return `(ошибка: ${data.Error})`;
  return `${data.imdbID} | ${data.Title} (${data.Year}) | dir: ${data.Director} | ${data.Country} | ${data.Genre}`;
}

async function ruExtract(title, len = 600) {
  const url = new URL('https://ru.wikipedia.org/w/api.php');
  url.searchParams.set('action', 'query');
  url.searchParams.set('titles', title);
  url.searchParams.set('prop', 'extracts');
  url.searchParams.set('explaintext', '1');
  url.searchParams.set('exintro', '1');
  url.searchParams.set('format', 'json');
  url.searchParams.set('formatversion', '2');
  const data = await getJson(url);
  const page = data.query?.pages?.[0];
  if (!page || page.missing !== undefined) return '(нет статьи)';
  return `[${page.title}] ` + (page.extract || '').replace(/\s+/g, ' ').slice(0, len);
}

async function imdbIdViaQ(title) {
  const url = new URL('https://ru.wikipedia.org/w/api.php');
  url.searchParams.set('action', 'query');
  url.searchParams.set('titles', title);
  url.searchParams.set('prop', 'pageprops');
  url.searchParams.set('format', 'json');
  url.searchParams.set('formatversion', '2');
  const data = await getJson(url);
  const page = data.query?.pages?.[0];
  const qid = page?.pageprops?.wikibase_item;
  if (!qid) return `${title}: нет QID`;
  const e = await getJson(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${qid}&format=json&formatversion=2&props=claims`);
  const ent = e.entities?.[qid];
  const p345 = ent?.claims?.P345?.[0]?.mainsnak?.datavalue?.value ?? null;
  return `${title}: ${qid} imdb=${p345 ?? '-'}`;
}

console.log('== OMDb verify ==');
for (const id of ['tt0490215', 'tt3560686', 'tt10409590', 'tt26693304']) {
  console.log('  ' + (await omdbId(id)));
  await sleep(250);
}

console.log('\n== RU ==');
console.log('  ' + (await ruExtract('Жить (фильм, 2010)', 500)));
await sleep(1000);
console.log('  ' + (await imdbIdViaQ('Жить (фильм, 2010)')));
await sleep(1000);
console.log('  ' + (await ruExtract('Казнь (фильм)', 700)));
await sleep(1000);
console.log('  ' + (await ruExtract('Казнь', 400)));