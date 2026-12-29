import { OMDB_API_KEY } from './omdb-key.mjs';

for (const q of ['Total Recall', "Cassandra's Dream"]) {
  const res = await fetch(`https://www.omdbapi.com/?s=${encodeURIComponent(q)}&type=movie&apikey=${OMDB_API_KEY}`);
  const d = await res.json();
  console.log(`OMDB s="${q}": ${(d.Search ?? []).slice(0, 4).map((x) => `${x.Title} (${x.Year}) ${x.imdbID}`).join(' | ') || d.Error}`);
}
const res = await fetch(`https://www.omdbapi.com/?i=tt0286502&apikey=${OMDB_API_KEY}`);
const d = await res.json();
console.log(`tt0286502: ${d.Title} (${d.Year}) ${d.Director}`);