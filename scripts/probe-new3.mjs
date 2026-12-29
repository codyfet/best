import { OMDB_API_KEY } from './omdb-key.mjs';

const IDS = ['tt0092965', 'tt0154506', 'tt0069068', 'tt3072482', 'tt6304162', 'tt0096969', 'tt0124207', 'tt0102368', 'tt0079679'];
for (const id of IDS) {
  const res = await fetch(`https://www.omdbapi.com/?i=${id}&apikey=${OMDB_API_KEY}`);
  const d = await res.json();
  console.log(`${id}: ${d.Title} (${d.Year}) ${d.Director ?? ''}`);
}
console.log('== probe3 done ==');