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
  ['Silence', '2016'],
  ['Golden Calf', null],
  ['RRR', null],
  ['Ford v Ferrari', null],
  ['Meet the Parents', null],
  ['The Fool', '2014'],
  ["Don't Look Up", null],
  ['Love', '2015'],
  ['The Platform', null],
  ['Equilibrium', null],
  ['Deepwater Horizon', null],
  ['Bull', '2022'],
  ['Color of Night', null],
  ['Ghost', '1994'],
  ['Dealer', '2023'],
];

for (const [q, y] of tasks) {
  const results = await search(q, y);
  console.log(`\n«${q}»${y ? ` (${y})` : ''}:`);
  for (const r of results) console.log('  ' + r);
  await sleep(300);
}