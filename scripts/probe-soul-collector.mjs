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
  url.searchParams.set('srlimit', '8');
  url.searchParams.set('format', 'json');
  url.searchParams.set('formatversion', '2');
  const data = await getJson(url);
  return (data.query?.search ?? []).map((s) => s.title);
}

async function omdbSearch(query) {
  const url = new URL('https://www.omdbapi.com/');
  url.searchParams.set('s', query);
  url.searchParams.set('type', 'movie');
  url.searchParams.set('apikey', OMDB_API_KEY);
  const data = await getJson(url);
  if (data.Error) return [`(ошибка: ${data.Error})`];
  if (!data.Search) return ['(ничего)'];
  return data.Search.slice(0, 10).map((m) => `${m.imdbID} | ${m.Title} (${m.Year})`);
}

async function omdbCast(id) {
  const url = new URL('https://www.omdbapi.com/');
  url.searchParams.set('i', id);
  url.searchParams.set('apikey', OMDB_API_KEY);
  const data = await getJson(url);
  if (data.Error) return null;
  return `${data.Title} (${data.Year}) | dir ${data.Director} | actors: ${data.Actors}`;
}

console.log('== RU search ==');
for (const q of ['Собиратель душ фильм', 'Собиратель душ']) {
  console.log(`«${q}» →`);
  for (const t of await ruSearch(q)) console.log('  ' + t);
  await sleep(1000);
}

console.log('\n== OMDb Soul Collector ==');
for (const r of await omdbSearch('Soul Collector')) console.log('  ' + r);
await sleep(300);
console.log('\n== OMDb The Soul Collector ==');
for (const r of await omdbSearch('The Soul Collector')) console.log('  ' + r);
await sleep(300);

console.log('\n== Cast check ==');
for (const id of ['tt0844479', 'tt0190865', 'tt10538592']) {
  const c = await omdbCast(id);
  console.log('  ' + (c ?? id + ': ошибка'));
  await sleep(300);
}