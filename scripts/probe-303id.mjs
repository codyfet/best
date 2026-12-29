import { OMDB_API_KEY } from './omdb-key.mjs';

const UA = 'RatingYearInReview/1.0 (personal project; contact: codyfet@mail.ru) node/22';

async function getJson(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
  return res.json();
}

const e = await getJson('https://www.wikidata.org/w/api.php?action=wbgetentities&ids=Q55238516&format=json&formatversion=2&props=claims');
const imdb = e.entities?.Q55238516?.claims?.P345?.[0]?.mainsnak?.datavalue?.value;
console.log('wikidata imdb:', imdb ?? '-');

if (!imdb) {
  const url = new URL('https://www.omdbapi.com/');
  url.searchParams.set('s', '303');
  url.searchParams.set('type', 'movie');
  url.searchParams.set('y', '2018');
  url.searchParams.set('apikey', OMDB_API_KEY);
  const data = await getJson(url);
  for (const m of (data.Search ?? []).slice(0, 5)) console.log(`  ${m.imdbID} | ${m.Title} (${m.Year})`);
}