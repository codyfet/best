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

function claimValues(claims, prop) {
  return (claims[prop] ?? [])
    .map((c) => c.mainsnak?.datavalue?.value)
    .filter(Boolean);
}

// 1. Солнцепёк (фильм) и Великая ирония: QID → IMDb (P345), год (P577), режиссёр (P57)
for (const title of ['Солнцепёк (фильм)', 'Великая ирония']) {
  const s = await wd({
    action: 'wbsearchentities', search: title, language: 'ru', limit: '3', type: 'item',
  });
  console.log(`\n=== Wikidata «${title}» ===`);
  console.log((s.search ?? []).map((x) => `${x.id} ${x.label} — ${x.description ?? ''}`).join('\n') || '(ничего)');
  const qid = s.search?.[0]?.id;
  if (qid) {
    await sleep(1000);
    const e = await wd({ action: 'wbgetentities', ids: qid, props: 'claims' });
    const claims = e.entities?.[qid]?.claims ?? {};
    console.log('IMDb (P345):', claimValues(claims, 'P345').join(', ') || '(нет)');
    console.log('Год (P577):', claimValues(claims, 'P577').map((v) => v.time ?? v).join(', ') || '(нет)');
    console.log('Режиссёр (P57):', claimValues(claims, 'P57').map((v) => v.id).join(', ') || '(нет)');
  }
  await sleep(1000);
}

// 2. Быков, Юрий Анатольевич — полный текст, ищем «Майор»
const bv = await wiki({
  action: 'query', titles: 'Быков, Юрий Анатольевич', prop: 'extracts',
  explaintext: '1', redirects: '1',
});
const page = bv.query?.pages?.[0];
const text = page?.extract ?? '';
console.log('\n=== Быков, Юрий Анатольевич ===');
console.log(text.slice(0, 300));
const majIdx = text.indexOf('Майор');
if (majIdx >= 0) {
  console.log('...\nКонтекст «Майор»:\n' + text.slice(Math.max(0, majIdx - 200), majIdx + 300));
} else {
  console.log('«Майор» в тексте не найден');
}

await sleep(1000);

// 3. Дочь: более точные поиски
for (const q of ['Дочь (фильм, 2024)', 'Дочь фильм 2024 Россия', 'Моя дочь фильм 2024']) {
  const d = await wiki({
    action: 'query', list: 'search', srsearch: q, srlimit: '6',
  });
  console.log(`\nПоиск «${q}»:`);
  console.log((d.query?.search ?? []).map((x) => x.title).join(' | ') || '(ничего)');
  await sleep(1000);
}