import { OMDB_API_KEY } from './omdb-key.mjs';

const UA = 'RatingYearInReview/1.0 (personal project; contact: codyfet@mail.ru) node/22';

async function getJson(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
  return res.json();
}

const url = new URL('https://ru.wikipedia.org/w/api.php');
url.searchParams.set('action', 'query');
url.searchParams.set('titles', 'Казнь (фильм)');
url.searchParams.set('prop', 'pageprops');
url.searchParams.set('format', 'json');
url.searchParams.set('formatversion', '2');
const data = await getJson(url);
const qid = Object.values(data.query.pages)[0]?.pageprops?.wikibase_item;
console.log('qid:', qid);
if (qid) {
  const e = await getJson(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${qid}&format=json&formatversion=2&props=claims`);
  const p345 = e.entities?.[qid]?.claims?.P345?.[0]?.mainsnak?.datavalue?.value;
  console.log('imdb Kazn:', p345);
}

const omdb = new URL('https://www.omdbapi.com/');
omdb.searchParams.set('i', 'tt0099653');
omdb.searchParams.set('apikey', OMDB_API_KEY);
const g = await getJson(omdb);
console.log('ghost:', g.Error ?? `${g.imdbID} | ${g.Title} (${g.Year}) | dir: ${g.Director} | ${g.Country}`);