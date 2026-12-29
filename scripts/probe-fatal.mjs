import { OMDB_API_KEY } from './omdb-key.mjs';

const res = await fetch(`https://www.omdbapi.com/?s=${encodeURIComponent('Fatal Attraction')}&type=movie&apikey=${OMDB_API_KEY}`);
const d = await res.json();
console.log((d.Search ?? []).slice(0, 4).map((x) => `${x.Title} (${x.Year}) ${x.imdbID}`).join(' | ') || d.Error);