import { OMDB_API_KEY } from './omdb-key.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function search(query, year) {
  const url = new URL('https://www.omdbapi.com/');
  url.searchParams.set('s', query);
  url.searchParams.set('type', 'movie');
  if (year) url.searchParams.set('y', year);
  url.searchParams.set('apikey', OMDB_API_KEY);
  const res = await fetch(url);
  const data = await res.json();
  if (data.Error) return [`(ошибка: ${data.Error})`];
  if (!data.Search) return ['(ничего не найдено)'];
  return data.Search.slice(0, 5).map((m) => `${m.imdbID} | ${m.Title} (${m.Year})`);
}

const tasks = [
  ['Furiosa', null],
  ['Victoria', null],
  ['Victoria', '2024'],
  ['The Daughter', null],
  ['Daughter', '2024'],
  ['Anora', null],
  ['Major', '2024'],
  ['The Major', null],
  ['The Substance', null],
  ['Oppenheimer', null],
  ['Solntsepek', null],
  ['Soltsepek', null],
  ['Ministry of Ungentlemanly Warfare', null],
  ['Grand Illusion', null],
  ['Great Irony', null],
];

for (const [q, y] of tasks) {
  const results = await search(q, y);
  console.log(`\n«${q}»${y ? ` (${y})` : ''}:`);
  for (const r of results) console.log('  ' + r);
  await sleep(300);
}