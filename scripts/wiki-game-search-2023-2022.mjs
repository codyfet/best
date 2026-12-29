const UA = 'RatingYearInReview/1.0 (personal project; contact: codyfet@mail.ru) node/22';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function search(lang, query) {
  const url = new URL(`https://${lang}.wikipedia.org/w/api.php`);
  url.searchParams.set('action', 'query');
  url.searchParams.set('list', 'search');
  url.searchParams.set('srsearch', query);
  url.searchParams.set('srlimit', '4');
  url.searchParams.set('format', 'json');
  url.searchParams.set('formatversion', '2');
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) return [`HTTP ${res.status}`];
  const data = await res.json();
  return (data.query?.search ?? []).map((s) => s.title);
}

const queries = [
  'God of War 2018',
  'A Plague Tale: Innocence',
  'The Binding of Isaac: Repentance',
  'The Quarry',
  'Animal Crossing: New Horizons',
  'Stray',
  "Astro's Playroom",
  'F1 2021',
  'Vampire: The Masquerade Swansong',
  'It Takes Two',
  'Life is Strange: True Colors',
  'Mafia 2020',
  'The Walking Dead Telltale',
  'Twin Mirror',
  'Murdered: Soul Suspect',
  'Fallout 4',
];

for (const q of queries) {
  const found = await search('en', q);
  console.log(`[en] «${q}» → ${found.join(' | ')}`);
  await sleep(900);
}