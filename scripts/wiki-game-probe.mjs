const UA = 'RatingYearInReview/1.0 (personal project; contact: codyfet@mail.ru) node/22';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function wiki(lang, params) {
  const url = new URL(`https://${lang}.wikipedia.org/w/api.php`);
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

// 1. Инфобоксы: release / developer
for (const title of ['BeamNG.drive', 'Songs of Conquest']) {
  const d = await wiki('en', { action: 'parse', page: title, prop: 'wikitext', redirects: '1' });
  const wt = d.parse?.wikitext ?? '';
  const lines = wt.split('\n').filter((l) => /^\s*\|\s*(release|developer|publisher|engine)\s*=/i.test(l));
  console.log(`\n=== ${title} (инфобокс) ===`);
  console.log(lines.slice(0, 10).join('\n') || '(не найдено)');
  await sleep(1000);
}

// 2. New Star GP: есть ли статья на ru.wikipedia? полный=en-extract
const ruSearch = await wiki('ru', {
  action: 'query', list: 'search', srsearch: 'New Star GP', srlimit: '5',
});
console.log('\n=== ru.wikipedia: поиск «New Star GP» ===');
console.log((ruSearch.query?.search ?? []).map((s) => s.title).join(' | ') || '(ничего)');
await sleep(1000);

const enFull = await wiki('en', {
  action: 'query', titles: 'New Star GP', prop: 'extracts', explaintext: '1', redirects: '1',
});
const page = enFull.query?.pages?.[0];
console.log('\n=== en.wikipedia: полный текст «New Star GP» ===');
console.log(page?.extract?.slice(0, 1200) || '(пусто)');
await sleep(1000);

// 3. Songs of Conquest: разработчик в Wikidata?
const s = await wd({
  action: 'wbsearchentities', search: 'Songs of Conquest', language: 'en', limit: '1', type: 'item',
});
const qid = s.search?.[0]?.id;
console.log(`\n=== Wikidata: Songs of Conquest → ${qid} (${s.search?.[0]?.label}) ===`);
if (qid) {
  await sleep(1000);
  const e = await wd({ action: 'wbgetentities', ids: qid, props: 'claims' });
  const claims = e.entities?.[qid]?.claims ?? {};
  console.log('P178 (developer):', JSON.stringify(claims.P178 ?? null));
  console.log('P577 (publication date):', JSON.stringify(claims.P577 ?? null));
}

// 4. Лейблы, которые не подтянулись
await sleep(1000);
const le = await wd({ action: 'wbgetentities', ids: 'Q3504740|Q33465912', props: 'labels', languages: 'en|ru' });
console.log('\n=== Labels Q3504740 / Q33465912 ===');
for (const [id, ent] of Object.entries(le.entities ?? {})) {
  console.log(id, '→', ent.labels?.en?.value ?? ent.labels?.ru?.value ?? '(без лейбла)');
}