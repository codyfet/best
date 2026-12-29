import { OMDB_API_KEY } from './omdb-key.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

const url = new URL('https://www.omdbapi.com/');
url.searchParams.set('s', 'Longlegs');
url.searchParams.set('type', 'movie');
url.searchParams.set('apikey', OMDB_API_KEY);
const data = await getJson(url);
for (const m of (data.Search ?? []).slice(0, 5)) {
  console.log(`${m.imdbID} | ${m.Title} (${m.Year})`);
  await sleep(300);
}