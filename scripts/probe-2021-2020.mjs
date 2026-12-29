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

console.log('== RU unclear ==');
for (const q of ['Экстаз фильм 2018', 'Жвалы', 'Связь фильм 2012', 'Наркокурьер фильм', 'Закатать в асфальт фильм', 'Кловерфилд фильм']) {
  console.log(`«${q}» →`);
  for (const t of await ruSearch(q)) console.log('  ' + t);
  await sleep(900);
}

console.log('\n== OMDb verify ==');
for (const q of [
  'Irreversible', 'La Haine', 'Pusher', 'Trainspotting', 'Brawl in Cell Block 99',
  'Children of Men', 'The Irishman', 'Parasite', 'Whiplash', 'Blade Runner 2049',
  'Midsommar', 'Under the Silver Lake', 'Bone Tomahawk', 'Misery', 'Tenet',
]) {
  console.log(`«${q}» →`);
  for (const r of await omdbSearch(q)) console.log('  ' + r);
  await sleep(250);
}

console.log('\n== EN games ==');
for (const q of [
  'The Last of Us Part II', 'XCOM 2', 'Until Dawn', 'A Way Out', 'Inside video game',
  'Far Cry 5', 'Magic: The Gathering Arena', 'Order 1886', 'Red Dead Redemption 2',
  'Life Is Strange 2', 'The Awesome Adventures of Captain Spirit', 'Worms video game',
  "Uncharted 4: A Thief's End", 'Battlefield 1', 'Erica video game',
]) {
  console.log(`«${q}» → ${await enSearch(q)}`);
  await sleep(800);
}