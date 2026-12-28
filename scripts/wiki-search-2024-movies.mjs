const UA = 'RatingYearInReview/1.0 (personal project; contact: codyfet@mail.ru) node/22';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function search(query) {
  const url = new URL('https://ru.wikipedia.org/w/api.php');
  url.searchParams.set('action', 'query');
  url.searchParams.set('list', 'search');
  url.searchParams.set('srsearch', query);
  url.searchParams.set('srlimit', '6');
  url.searchParams.set('format', 'json');
  url.searchParams.set('formatversion', '2');
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) return [`HTTP ${res.status}`];
  const data = await res.json();
  return (data.query?.search ?? []).map((s) => s.title);
}

const queries = [
  'Солнцепёк фильм',
  'Майор фильм 2024 Быков',
  'Дочь российский фильм 2024',
  'Великая ирония',
  'Великая ирония Вуди Аллен',
];

for (const q of queries) {
  const found = await search(q);
  console.log(`\n«${q}»:`);
  for (const t of found) console.log('  ' + t);
  await sleep(1000);
}