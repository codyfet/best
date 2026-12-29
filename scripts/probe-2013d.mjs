import { OMDB_API_KEY } from './omdb-key.mjs';
import { ruPage, sleep } from './ru-wiki-lib.mjs';

for (const q of ['Sherlock Holmes', 'La Cérémonie']) {
  const res = await fetch(`https://www.omdbapi.com/?s=${encodeURIComponent(q)}&type=movie&apikey=${OMDB_API_KEY}`);
  const d = await res.json();
  console.log(`OMDB s="${q}": ${(d.Search ?? []).slice(0, 5).map((x) => `${x.Title} (${x.Year}) ${x.imdbID}`).join(' | ') || d.Error}`);
  await sleep(300);
}

const page = await ruPage('Беспредел');
console.log('\nRU «Беспредел» extract:\n' + (page?.extract ?? 'missing'));