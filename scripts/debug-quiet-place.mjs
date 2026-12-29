const UA = 'RatingYearInReview/1.0 (personal project; contact: codyfet@mail.ru) node/22';

async function getJson(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

const s = await getJson('https://ru.wikipedia.org/w/api.php?action=query&list=search&srsearch=' + encodeURIComponent('Тихое место') + '&srlimit=5&format=json&formatversion=2');
const titles = (s.query?.search ?? []).map((x) => x.title);
console.log('search:', titles.join(' | '));

for (const t of titles.slice(0, 2)) {
  const e = await getJson('https://ru.wikipedia.org/w/api.php?action=query&titles=' + encodeURIComponent(t) + '&prop=extracts&explaintext=1&format=json&formatversion=2');
  const page = Object.values(e.query.pages)[0];
  const ex = page?.extract || '';
  const lines = ex.split('\n');
  const idx = lines.findIndex((l) => ['Сюжет', 'Содержание'].includes(l.trim()));
  console.log(`\n== ${t}: missing=${page?.missing !== undefined} len=${ex.length} сюжетline=${idx}`);
  console.log('head:', ex.replace(/\s+/g, ' ').slice(0, 260));
  if (idx >= 0) console.log('plot head:', lines.slice(idx + 1, idx + 8).join(' ').replace(/\s+/g, ' ').slice(0, 200));
}