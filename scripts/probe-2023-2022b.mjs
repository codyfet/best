import { OMDB_API_KEY } from './omdb-key.mjs';

const UA = 'RatingYearInReview/1.0 (personal project; contact: codyfet@mail.ru) node/22';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
  return res.json();
}

async function ruSearch(query) {
  const url = new URL('https://ru.wikipedia.org/w/api.php');
  url.searchParams.set('action', 'query');
  url.searchParams.set('list', 'search');
  url.searchParams.set('srsearch', query);
  url.searchParams.set('srlimit', '6');
  url.searchParams.set('format', 'json');
  url.searchParams.set('formatversion', '2');
  const data = await getJson(url);
  return (data.query?.search ?? []).map((s) => s.title);
}

async function ruFullExtract(title, len = 2200) {
  const url = new URL('https://ru.wikipedia.org/w/api.php');
  url.searchParams.set('action', 'query');
  url.searchParams.set('titles', title);
  url.searchParams.set('prop', 'extracts');
  url.searchParams.set('explaintext', '1');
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

async function omdbSearch(query, slice = 10) {
  const url = new URL('https://www.omdbapi.com/');
  url.searchParams.set('s', query);
  url.searchParams.set('type', 'movie');
  url.searchParams.set('apikey', OMDB_API_KEY);
  const data = await getJson(url);
  if (data.Error) return [`(ошибка: ${data.Error})`];
  if (!data.Search) return ['(ничего)'];
  return data.Search.slice(0, slice).map((m) => `${m.imdbID} | ${m.Title} (${m.Year})`);
}

console.log('== OMDb Silence ==');
for (const r of await omdbSearch('Silence')) console.log('  ' + r);
await sleep(300);

console.log('\n== RU searches ==');
for (const q of ['Жить Юрий Быков фильм', 'Казнь фильм', 'Квантания']) {
  console.log(`«${q}» →`);
  for (const t of await ruSearch(q)) console.log('  ' + t);
  await sleep(1000);
}

console.log('\n== IMDb via QID ==');
for (const t of ['Дурак (фильм)', 'Бык (фильм, 2019)', 'Айта (фильм)', 'Айта']) {
  console.log('  ' + (await imdbIdViaQ(t)));
  await sleep(1000);
}

console.log('\n== OMDb Aita ==');
for (const r of await omdbSearch('Aita', 6)) console.log('  ' + r);