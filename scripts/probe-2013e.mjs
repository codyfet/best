import { OMDB_API_KEY } from './omdb-key.mjs';
import { ruPage, sleep } from './ru-wiki-lib.mjs';

const res = await fetch(`https://www.omdbapi.com/?s=${encodeURIComponent('Violent Cop')}&type=movie&apikey=${OMDB_API_KEY}`);
const d = await res.json();
console.log(`OMDB s="Violent Cop": ${(d.Search ?? []).slice(0, 4).map((x) => `${x.Title} (${x.Year}) ${x.imdbID}`).join(' | ') || d.Error}`);

const page = await ruPage('Китано, Такеши');
const ex = page?.extract ?? '';
console.log('extract len:', ex.length);
const idx = ex.indexOf('Беспредел');
console.log('«Беспредел» in Kitano article at:', idx);
if (idx >= 0) console.log(ex.slice(Math.max(0, idx - 400), idx + 400).replace(/\s+/g, ' '));
const idx2 = ex.indexOf('Violent');
console.log('«Violent» at:', idx2);
if (idx2 >= 0) console.log(ex.slice(Math.max(0, idx2 - 300), idx2 + 300).replace(/\s+/g, ' '));