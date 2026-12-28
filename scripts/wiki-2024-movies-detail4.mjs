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

// 1. Дело храбрых: о каком фильме статья?
const deloEx = await wiki({ action: 'query', titles: 'Дело храбрых', prop: 'extracts', explaintext: '1', redirects: '1' });
const deloPage = deloEx.query?.pages?.[0];
console.log('=== Дело храбрых (интро) ===');
console.log((deloPage?.extract ?? '(нет)').slice(0, 400));

await sleep(1000);

const deloWt = await wiki({ action: 'parse', page: 'Дело храбрых', prop: 'wikitext', redirects: '1' });
console.log('IMDb из wikitext:', imdbFromText(deloWt.parse?.wikitext ?? '') ?? '(не найден)');

await sleep(1000);

// 2. Дочь (фильм, 2012): полный wikitext — режиссёр, год, ссылки
const dochWt = await wiki({ action: 'parse', page: 'Дочь (фильм, 2012)', prop: 'wikitext', redirects: '1' });
const dochText = dochWt.parse?.wikitext ?? '';
console.log('\n=== Дочь (фильм, 2012): wikitext (первые 800 симв.) ===');
console.log(dochText.slice(0, 800));
console.log('IMDb:', imdbFromText(dochText) ?? '(не найден)');

await sleep(1000);

// 3. Wikidata: Дочь 2012
const dochWd = await wd({ action: 'wbsearchentities', search: 'Дочь фильм 2012', language: 'ru', limit: '5', type: 'item' });
console.log('\nWikidata «Дочь фильм 2012»:', (dochWd.search ?? []).map((x) => `${x.id} ${x.label} — ${x.description ?? ''}`).join('\n') || '(ничего)');