import { OMDB_API_KEY } from './omdb-key.mjs';
import { ruSearch, ruPage, sleep } from './ru-wiki-lib.mjs';

const IDS = ['tt1895315', 'tt0119250', 'tt0390808', 'tt0039739', 'tt0111438', 'tt2397535', 'tt0056119', 'tt2101441'];
for (const id of IDS) {
  const res = await fetch(`https://www.omdbapi.com/?i=${id}&apikey=${OMDB_API_KEY}`);
  const d = await res.json();
  console.log(`OMDB ${id}: ${d.Title} (${d.Year}) ${d.Director}`);
  await sleep(400);
}

for (const q of ['Following', 'Stalker Nolan']) {
  const res = await fetch(`https://www.omdbapi.com/?s=${encodeURIComponent(q)}&type=movie&apikey=${OMDB_API_KEY}`);
  const d = await res.json();
  console.log(`OMDB s="${q}": ${(d.Search ?? []).slice(0, 5).map((x) => `${x.Title} (${x.Year}) ${x.imdbID}`).join(' | ') || d.Error}`);
  await sleep(400);
}

const p = await ruPage('Преследование (фильм)');
console.log('\nRU «Преследование (фильм)» extract:\n' + (p?.extract ?? 'missing'));

const s = await ruSearch('Роковое искупление фильм');
await sleep(900);
console.log('\nRU search «Роковое искупление фильм»: ' + s.slice(0, 6).join(' | '));
console.log('== probe2 done ==');