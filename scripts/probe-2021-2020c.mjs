const UA = 'RatingYearInReview/1.0 (personal project; contact: codyfet@mail.ru) node/22';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
  return res.json();
}

async function ruSearch(query) {
  const url = new URL('https://ru.wikipedia.org/w/api.php');
  url.searchParams.set('action', 'query');
  url.searchParams.set('list', 'search');
  url.searchParams.set('srsearch', query);
  url.searchParams.set('srlimit', '6');
  url.searchParams.set('format', 'json');
  url.searchParams.set('formatversion', '2');
  const data = await getJson(url);
  return (data.query?.search ?? []).map((s) => s.title);
}

async function ruExtract(title, len = 600) {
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

console.log('«Мандибулы фильм 2020» →');
for (const t of await ruSearch('Мандибулы фильм 2020')) console.log('  ' + t);
await sleep(1000);

console.log('\n' + (await ruExtract('Mandibles')));
await sleep(1000);
console.log('\n' + (await ruExtract('Наркокурьер (значения)')));
await sleep(1000);
console.log('\n' + (await ruExtract('Связь (фильм, 2013)')));