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
  'RoboCop: Rogue City',
  'Alan Wake',
  'Hot Wheels Unleashed',
  'Astro Bot',
  'Enter the Gungeon',
  'Cuphead',
  "Five Nights at Freddy's: Secret of the Mimic",
  "Five Nights at Freddy's: Into the Pit",
  'LEGO Horizon Adventures',
];

for (const q of queries) {
  const found = await search('en', q);
  console.log(`[en] «${q}» → ${found.join(' | ')}`);
  await sleep(900);
}