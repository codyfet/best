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
  ['Kingdom Come: Deliverance', 'en'],
  ['Kingdom Come: Deliverance II', 'en'],
  ['The House of Ashes', 'en'],
  ['The Dark Pictures Anthology: House of Ashes', 'en'],
  ['The Dark Pictures Anthology: Little Hope', 'en'],
  ['Man of Medan', 'en'],
  ['The Dark Pictures Anthology: Man of Medan', 'en'],
  ['FlatOut 4: Total Insanity', 'en'],
  ['FlatOut', 'en'],
  ['BeamNG.drive', 'en'],
  ['Driveclub', 'en'],
  ['New Star GP', 'en'],
  ['Songs of Conquest', 'en'],
  ['Steal a Brainrot', 'en'],
  ['Roblox', 'en'],
  ['Grid Legends', 'en'],
];

for (const [q, lang] of queries) {
  const found = await search(lang, q);
  console.log(`[${lang}] «${q}» → ${found.join(' | ')}`);
  await sleep(900);
}