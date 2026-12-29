import { OMDB_API_KEY } from './omdb-key.mjs';

const UA = 'RatingYearInReview/1.0 (personal project; contact: codyfet@mail.ru) node/22';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
  return res.json();
}

async function search(lang, query) {
  const url = new URL(`https://${lang}.wikipedia.org/w/api.php`);
  url.searchParams.set('action', 'query');
  url.searchParams.set('list', 'search');
  url.searchParams.set('srsearch', query);
  url.searchParams.set('srlimit', '6');
  url.searchParams.set('format', 'json');
  url.searchParams.set('formatversion', '2');
  const data = await getJson(url);
  return (data.query?.search ?? []).map((s) => s.title);
}

console.log('ru «Романтики-303» →', (await search('ru', 'Романтики-303')).join(' | '));
await sleep(900);
console.log('ru «Романтики 303 немецкий фильм» →', (await search('ru', 'Романтики 303 немецкий фильм')).join(' | '));
await sleep(900);
console.log('en «Romantics 303» →', (await search('en', 'Romantics 303')).join(' | '));
await sleep(900);
console.log('en «Romantic 303 German film» →', (await search('en', 'Romantic 303 German film')).join(' | '));
await sleep(900);

const url = new URL('https://www.omdbapi.com/');
url.searchParams.set('s', 'Romantics');
url.searchParams.set('type', 'movie');
url.searchParams.set('apikey', OMDB_API_KEY);
const data = await getJson(url);
console.log('OMDb Romantics →');
for (const m of (data.Search ?? []).slice(0, 6)) console.log(`  ${m.imdbID} | ${m.Title} (${m.Year})`);