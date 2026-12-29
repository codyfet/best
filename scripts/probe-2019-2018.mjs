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
  url.searchParams.set('srlimit', '5');
  url.searchParams.set('format', 'json');
  url.searchParams.set('formatversion', '2');
  const data = await getJson(url);
  return (data.query?.search ?? []).map((s) => s.title);
}

async function enSearch(query) {
  const url = new URL('https://en.wikipedia.org/w/api.php');
  url.searchParams.set('action', 'query');
  url.searchParams.set('list', 'search');
  url.searchParams.set('srsearch', query);
  url.searchParams.set('srlimit', '4');
  url.searchParams.set('format', 'json');
  url.searchParams.set('formatversion', '2');
  const data = await getJson(url);
  return (data.query?.search ?? []).map((s) => s.title).join(' | ') || '(пусто)';
}

async function omdbSearch(query) {
  const url = new URL('https://www.omdbapi.com/');
  url.searchParams.set('s', query);
  url.searchParams.set('type', 'movie');
  url.searchParams.set('apikey', OMDB_API_KEY);
  const data = await getJson(url);
  if (data.Error) return [`(ошибка: ${data.Error})`];
  if (!data.Search) return ['(ничего)'];
  return data.Search.slice(0, 3).map((m) => `${m.imdbID} | ${m.Title} (${m.Year})`);
}

console.log('== RU unclear films ==');
for (const q of [
  'Нация убийц фильм',
  'Романтики 303',
  'Как я теперь люблю фильм',
  'Хватай деньги и беги фильм',
  'Горько фильм 2013',
  'Аритмия фильм 2017',
  'Пальмы в снегу фильм',
  'Девушка в тумане фильм',
  'Черная бабочка фильм',
]) {
  console.log(`«${q}» →`);
  for (const t of await ruSearch(q)) console.log('  ' + t);
  await sleep(900);
}

console.log('\n== OMDb verify ==');
for (const q of [
  'Lady Bird', 'Three Comrades', 'The Hunt', 'Annihilation', 'A Quiet Place',
  'Manhattan', 'Lock Stock and Two Smoking Barrels', 'The Invisible Guest',
  'Ready Player One', 'Wonder Wheel', 'The Babadook',
]) {
  console.log(`«${q}» →`);
  for (const r of await omdbSearch(q)) console.log('  ' + r);
  await sleep(250);
}

console.log('\n== EN games ==');
for (const q of [
  'The Last of Us video game', 'Far Cry 3', 'Red Dead Redemption video game',
  'The Walking Dead: Michonne', 'Uncharted 2: Among Thieves', 'Remember Me video game', 'Firewatch',
]) {
  console.log(`«${q}» → ${await enSearch(q)}`);
  await sleep(800);
}