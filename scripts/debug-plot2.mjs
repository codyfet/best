const UA = 'RatingYearInReview/1.0 (personal project; contact: codyfet@mail.ru) node/22';

async function getJson(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function ruFullExtract(title) {
  const url = new URL('https://ru.wikipedia.org/w/api.php');
  url.searchParams.set('action', 'query');
  url.searchParams.set('titles', title);
  url.searchParams.set('prop', 'extracts');
  url.searchParams.set('explaintext', '1');
  url.searchParams.set('format', 'json');
  url.searchParams.set('formatversion', '2');
  const data = await getJson(url);
  const page = data.query?.pages?.[0];
  if (!page || page.missing !== undefined) return null;
  return page.extract || null;
}

for (const title of ['Тихое место', 'Ирландец (фильм, 2019)', 'Манхэттен', 'Жвалы', 'Романтики (фильм)']) {
  const extract = await ruFullExtract(title);
  console.log(`\n===== ${title}: ${extract ? extract.length + ' симв.' : 'MISSING'}`);
  if (!extract) continue;
  console.log('LEAD600: ' + extract.slice(0, 600).replace(/\s+/g, ' '));
  const lines = extract.split('\n');
  lines.forEach((l, i) => {
    const t = l.trim();
    if (/^=+/.test(t)) console.log(`  H ${i}: [${t}]`);
  });
}