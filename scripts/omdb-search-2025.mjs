import { OMDB_API_KEY } from './omdb-key.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function search(query) {
  const url = new URL('https://www.omdbapi.com/');
  url.searchParams.set('s', query);
  url.searchParams.set('type', 'movie');
  url.searchParams.set('apikey', OMDB_API_KEY);
  const res = await fetch(url);
  const data = await res.json();
  if (data.Error) return [`(ошибка: ${data.Error})`];
  if (!data.Search) return ['(ничего не найдено)'];
  return data.Search.slice(0, 5).map((m) => `${m.imdbID} | ${m.Title} (${m.Year})`);
}

const queries = [
  'Варвар',
  'Barbarian',
  'Кто их пригласил',
  'Who Invited Them',
  'Муха',
  'The Fly',
  'Близкий человек',
  'Close',
  'Собиратель душ',
  'The Collector',
  'Капитан Волконогов бежал',
  'Volkogonov',
  'Приглашение',
  'The Invitation',
  'Beats',
  'Катастрофа',
  'Catastrophe',
  'Зеленая комната',
  'Green Room',
  'Грешники',
  'Sinners',
];

for (const q of queries) {
  const results = await search(q);
  console.log(`\n«${q}»:`);
  for (const r of results) console.log('  ' + r);
  await sleep(300);
}