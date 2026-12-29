const UA = 'RatingYearInReview/1.0 (personal project; contact: codyfet@mail.ru) node/22';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
  return res.json();
}

async function ruExtract(title, len = 550) {
  const url = new URL('https://ru.wikipedia.org/w/api.php');
  url.searchParams.set('action', 'query');
  url.searchParams.set('titles', title);
  url.searchParams.set('prop', 'extracts');
  url.searchParams.set('explaintext', '1');
  url.searchParams.set('format', 'json');
  url.searchParams.set('formatversion', '2');
  const data = await getJson(url);
  const page = data.query?.pages?.[0];
  if (!page || page.missing !== undefined) return '(нет статьи)';
  return `[${page.title}] ` + (page.extract || '').replace(/\s+/g, ' ').slice(0, len);
}

async function imdbIdViaQ(title) {
  const url = new URL('https://ru.wikipedia.org/w/api.php');
  url.searchParams.set('action', 'query');
  url.searchParams.set('titles', title);
  url.searchParams.set('prop', 'pageprops');
  url.searchParams.set('format', 'json');
  url.searchParams.set('formatversion', '2');
  const data = await getJson(url);
  const page = data.query?.pages?.[0];
  const qid = page?.pageprops?.wikibase_item;
  if (!qid) return `${title}: нет QID`;
  const e = await getJson(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${qid}&format=json&formatversion=2&props=claims`);
  const p345 = e.entities?.[qid]?.claims?.P345?.[0]?.mainsnak?.datavalue?.value ?? null;
  return `${title}: ${qid} imdb=${p345 ?? '-'}`;
}

for (const t of [
  'Нация убийц',
  'Романтики',
  'Романтики (фильм)',
  'Как я теперь люблю',
  'Хватай деньги и беги',
  'Горько! (фильм, 2013)',
  'Аритмия (фильм)',
  'Пальмы в снегу',
  'Девушка в тумане',
  'Чёрная бабочка (фильм, 2017)',
]) {
  console.log('\n' + (await ruExtract(t)));
  await sleep(900);
}

console.log('\n== IMDb via QID ==');
for (const t of [
  'Нация убийц',
  'Романтики (фильм)',
  'Как я теперь люблю',
  'Хватай деньги и беги',
  'Горько! (фильм, 2013)',
  'Аритмия (фильм)',
  'Пальмы в снегу',
  'Девушка в тумане',
  'Чёрная бабочка (фильм, 2017)',
]) {
  console.log('  ' + (await imdbIdViaQ(t)));
  await sleep(900);
}