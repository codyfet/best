const UA = 'RatingYearInReview/1.0 (personal project; contact: codyfet@mail.ru) node/22';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
  return res.json();
}

async function extract(lang, title, len = 700) {
  const url = new URL(`https://${lang}.wikipedia.org/w/api.php`);
  url.searchParams.set('action', 'query');
  url.searchParams.set('titles', title);
  url.searchParams.set('prop', 'extracts|pageprops');
  url.searchParams.set('explaintext', '1');
  url.searchParams.set('format', 'json');
  url.searchParams.set('formatversion', '2');
  const data = await getJson(url);
  const page = Object.values(data.query.pages)[0];
  if (!page || page.missing !== undefined) return '(нет статьи)';
  return `[${lang}] [${page.title}] ` + (page.extract || '').replace(/\s+/g, ' ').slice(0, len) + ` qid=${page.pageprops?.wikibase_item ?? '-'}`;
}

console.log(await extract('en', '303 (film)'));
await sleep(1000);
console.log(await extract('ru', 'Вайнгартнер, Ханс', 900));