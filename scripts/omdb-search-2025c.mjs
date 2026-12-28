import { OMDB_API_KEY } from './omdb-key.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function search(query, year) {
  const url = new URL('https://www.omdbapi.com/');
  url.searchParams.set('s', query);
  url.searchParams.set('type', 'movie');
  if (year) url.searchParams.set('y', year);
  url.searchParams.set('apikey', OMDB_API_KEY);
  const res = await fetch(url);
  const data = await res.json();
  if (data.Error) return [`(ошибка: ${data.Error})`];
  if (!data.Search) return ['(ничего не найдено)'];
  return data.Search.slice(0, 5).map((m) => `${m.imdbID} | ${m.Title} (${m.Year})`);
}

for (const [q, y] of [['Blue Ruin', null], ['Blue Ruin', '2014']]) {
  const results = await search(q, y);
  console.log(`\n«${q}» (${y}):`);
  for (const r of results) console.log('  ' + r);
  await sleep(300);
}