import { OMDB_API_KEY } from './omdb-key.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function detail(imdbId) {
  const url = new URL('https://www.omdbapi.com/');
  url.searchParams.set('i', imdbId);
  url.searchParams.set('plot', 'short');
  url.searchParams.set('apikey', OMDB_API_KEY);
  const res = await fetch(url);
  return res.json();
}

for (const id of ['tt7524414', 'tt34675624', 'tt35496213', 'tt17677178', 'tt8530978']) {
  const d = await detail(id);
  console.log(
    `${id} | ${d.Title} (${d.Year}) | ${d.Country} | ${d.Genre} | реж.: ${d.Director}\n` +
    `  ${d.Plot ?? ''}\n`
  );
  await sleep(300);
}