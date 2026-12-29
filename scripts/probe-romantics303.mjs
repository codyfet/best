const UA = 'RatingYearInReview/1.0 (personal project; contact: codyfet@mail.ru) node/22';

async function getJson(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
  return res.json();
}

const url = new URL('https://ru.wikipedia.org/w/api.php');
url.searchParams.set('action', 'query');
url.searchParams.set('titles', 'Романтики-303');
url.searchParams.set('prop', 'extracts|pageprops');
url.searchParams.set('explaintext', '1');
url.searchParams.set('format', 'json');
url.searchParams.set('formatversion', '2');
const data = await getJson(url);
const page = Object.values(data.query.pages)[0];
console.log(`[${page.title}] ` + (page.extract || '').replace(/\s+/g, ' ').slice(0, 500));
const qid = page.pageprops?.wikibase_item;
console.log('qid:', qid);
if (qid) {
  const e = await getJson(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${qid}&format=json&formatversion=2&props=claims`);
  console.log('imdb:', e.entities?.[qid]?.claims?.P345?.[0]?.mainsnak?.datavalue?.value ?? '-');
}