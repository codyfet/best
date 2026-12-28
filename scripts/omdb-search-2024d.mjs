import { OMDB_API_KEY } from './omdb-key.mjs';

const UA = 'RatingYearInReview/1.0 (personal project; contact: codyfet@mail.ru) node/22';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function omdbSearch(query) {
  const url = new URL('https://www.omdbapi.com/');
  url.searchParams.set('s', query);
  url.searchParams.set('type', 'movie');
  url.searchParams.set('apikey', OMDB_API_KEY);
  const res = await fetch(url);
  const data = await res.json();
  if (data.Error) return [`(ошибка: ${data.Error})`];
  if (!data.Search) return ['(ничего не найдено)'];
  return data.Search.slice(0, 6).map((m) => `${m.imdbID} | ${m.Title} (${m.Year})`);
}

async function omdbDetail(imdbId) {
  const url = new URL('https://www.omdbapi.com/');
  url.searchParams.set('i', imdbId);
  url.searchParams.set('plot', 'short');
  url.searchParams.set('apikey', OMDB_API_KEY);
  const res = await fetch(url);
  return res.json();
}

async function wiki(params) {
  const url = new URL('https://ru.wikipedia.org/w/api.php');
  url.searchParams.set('format', 'json');
  url.searchParams.set('formatversion', '2');
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

// 1. Hotsunlight (Солнцепёк) в OMDb
console.log('OMDb «Hotsunlight»:');
for (const r of await omdbSearch('Hotsunlight')) console.log('  ' + r);

await sleep(300);

// 2. Дочь (фильм, 2012): IMDb из wikitext
const dochWt = await wiki({ action: 'parse', page: 'Дочь (фильм, 2012)', prop: 'wikitext', redirects: '1' });
const dochText = dochWt.parse?.wikitext ?? '';
const m = dochText.match(/imdb\.com\/title\/(tt\d+)/i) ?? dochText.match(/\b(tt\d{7,})\b/);
console.log('\nДочь (2012) IMDb из wikitext:', m ? m[1] : '(не найден)');

await sleep(1000);

// 3. Дело храбрых — статья на ru.wiki?
const delo = await wiki({ action: 'query', list: 'search', srsearch: 'Дело храбрых', srlimit: '5' });
console.log('\nru.wiki «Дело храбрых»:', (delo.query?.search ?? []).map((x) => x.title).join(' | ') || '(ничего)');

await sleep(1000);

// 4. Детали найденных ID
for (const id of ['tt2594950', 'tt5177120', 'tt4226388']) {
  const d = await omdbDetail(id);
  console.log(`\n${id}: ${d.Title} (${d.Year}) | ${d.Country} | ${d.Director} | ${d.Genre}`);
  await sleep(300);
}