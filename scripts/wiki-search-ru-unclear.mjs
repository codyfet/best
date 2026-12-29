const UA = 'RatingYearInReview/1.0 (personal project; contact: codyfet@mail.ru) node/22';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function search(query) {
  const url = new URL('https://ru.wikipedia.org/w/api.php');
  url.searchParams.set('action', 'query');
  url.searchParams.set('list', 'search');
  url.searchParams.set('srsearch', query);
  url.searchParams.set('srlimit', '5');
  url.searchParams.set('format', 'json');
  url.searchParams.set('formatversion', '2');
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) return [`HTTP ${res.status}`];
  const data = await res.json();
  return (data.query?.search ?? []).map((s) => s.title);
}

const queries = [
  'За нас с вами фильм',
  'Цвет ночи фильм',
  'Полицейский седан фильм',
  'Привидение фильм 1994',
  'Военный ныряльщик',
  'Айта фильм',
  'Бык фильм 2022',
  'Казнь фильм Квантания',
  'Дилер 2 фильм',
  'Жить фильм Быков 2021',
  'В августе 44-го фильм',
  'Дурак фильм 2014 Быков',
  'Золотой телёнок фильм 1968',
];

for (const q of queries) {
  const found = await search(q);
  console.log(`\n«${q}»:`);
  for (const t of found) console.log('  ' + t);
  await sleep(1000);
}