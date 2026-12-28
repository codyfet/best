import { OMDB_API_KEY } from './omdb-key.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function search(query) {
  const url = new URL('https://www.omdbapi.com/');
  url.searchParams.set('s', query);
  url.searchParams.set('type', 'movie');
  url.searchParams.set('apikey', OMDB_API_KEY);
  const res = await fetch(url);
  const data = await res.json();
  if (data.Error) return [`(ошибка: ${data.Error})`];
  if (!data.Search) return ['(ничего не найдено)'];
  return data.Search.slice(0, 6).map((m) => `${m.imdbID} | ${m.Title} (${m.Year})`);
}

for (const q of ['Dochka', 'Bykov', 'Scorching Sun', 'Sunstroke', 'The Sun', 'Sons']) {
  const results = await search(q);
  console.log(`\n«${q}»:`);
  for (const r of results) console.log('  ' + r);
  await sleep(300);
}