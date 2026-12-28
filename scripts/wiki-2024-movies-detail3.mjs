const UA = 'RatingYearInReview/1.0 (personal project; contact: codyfet@mail.ru) node/22';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function wiki(params) {
  const url = new URL('https://ru.wikipedia.org/w/api.php');
  url.searchParams.set('format', 'json');
  url.searchParams.set('formatversion', '2');
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function wd(params) {
  const url = new URL('https://www.wikidata.org/w/api.php');
  url.searchParams.set('format', 'json');
  url.searchParams.set('formatversion', '2');
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

function imdbFromText(text) {
  const m = text.match(/imdb\.com\/title\/(tt\d+)/i) ?? text.match(/\b(tt\d{7,})\b/);
  return m ? m[1] : null;
}

// 1. Дочь (2012) и Дочь (2016): интро, какой российский?
for (const t of ['Дочь (фильм, 2012)', 'Дочь (фильм, 2016)']) {
  const d = await wiki({ action: 'query', titles: t, prop: 'extracts', explaintext: '1', redirects: '1' });
  const p = d.query?.pages?.[0];
  console.log(`\n=== ${t} ===`);
  console.log((p?.extract ?? '(нет)').slice(0, 350));
  await sleep(1000);
}

// 2. Майор (фильм): wikitext → IMDb ID
const majWt = await wiki({ action: 'parse', page: 'Майор (фильм)', prop: 'wikitext', redirects: '1' });
const majText = majWt.parse?.wikitext ?? '';
console.log('\n=== Майор (фильм): IMDb ===', imdbFromText(majText) ?? '(не найден в wikitext)');
const majYear = majText.match(/\|\s*год\s*=\s*([^\n|]+)/i);
console.log('год:', majYear ? majYear[1].trim() : '(нет)');

await sleep(1000);

// 3. Солнцепёк: Wikidata (просто «Солнцепёк») + wikitext → IMDb
const solWd = await wd({ action: 'wbsearchentities', search: 'Солнцепёк', language: 'ru', limit: '5', type: 'item' });
console.log('\nWikidata «Солнцепёк»:', (solWd.search ?? []).map((x) => `${x.id} ${x.label} — ${x.description ?? ''}`).join('\n') || '(ничего)');

await sleep(1000);

const solWt = await wiki({ action: 'parse', page: 'Солнцепёк (фильм)', prop: 'wikitext', redirects: '1' });
const solText = solWt.parse?.wikitext ?? '';
console.log('Солнцепёк IMDb из wikitext:', imdbFromText(solText) ?? '(не найден)');