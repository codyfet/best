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

for (const id of ['tt3829920', 'tt26819598', 'tt2416822', 'tt2084883']) {
  const d = await detail(id);
  console.log(
    `${id} | ${d.Title} (${d.Year}) | ${d.Country} | реж.: ${d.Director}\n` +
    `  актёры: ${d.Actors}\n  ${d.Plot ?? ''}\n`
  );
  await sleep(300);
}