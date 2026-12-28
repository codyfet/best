const UA = 'RatingYearInReview/1.0 (personal project; contact: codyfet@mail.ru) node/22';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function wd(params) {
  const url = new URL('https://www.wikidata.org/w/api.php');
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

const search = await wd({
  action: 'wbsearchentities', search: 'Kingdom Come: Deliverance',
  language: 'en', format: 'json', formatversion: '2', limit: '3',
});
console.log('Поиск:', search.search.map((s) => `${s.id} ${s.label}`).join(' | '));

const qid = search.search[0].id;
await sleep(1000);

const ent = await wd({ action: 'wbgetentities', ids: qid, format: 'json', formatversion: '2' });
const claims = ent.entities[qid].claims;

function firstValue(prop) {
  const c = claims[prop]?.[0];
  if (!c) return null;
  const dv = c.mainsnak?.datavalue;
  if (!dv) return null;
  if (dv.type === 'time') return dv.value.time.slice(0, 10);
  if (dv.type === 'string') return dv.value;
  if (dv.type === 'monolingualtext') return dv.value.text;
  return JSON.stringify(dv.value);
}

console.log('P577 (дата):', firstValue('P577'));
console.log('P178 (разработчик):', firstValue('P178'));
console.log('P136 (жанр):', claims['P136']?.map((c) => c.mainsnak?.datavalue?.value).join(', '));
console.log('P400 (платформа):', claims['P400']?.length, 'шт.');