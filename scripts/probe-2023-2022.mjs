import { OMDB_API_KEY } from './omdb-key.mjs';

const UA = 'RatingYearInReview/1.0 (personal project; contact: codyfet@mail.ru) node/22';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
  return res.json();
}

async function ruExtract(title) {
  const url = new URL('https://ru.wikipedia.org/w/api.php');
  url.searchParams.set('action', 'query');
  url.searchParams.set('titles', title);
  url.searchParams.set('prop', 'extracts');
  url.searchParams.set('explaintext', '1');
  url.searchParams.set('exintro', '1');
  url.searchParams.set('format', 'json');
  url.searchParams.set('formatversion', '2');
  const data = await getJson(url);
  const page = data.query?.pages?.[0];
  if (!page || page.missing !== undefined) return '(нет статьи)';
  const text = (page.extract || '').replace(/\s+/g, ' ').slice(0, 420);
  return `[${page.title}] ${text}`;
}

async function wdImdb(label) {
  const s = await getJson(`https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(label)}&language=ru&format=json&formatversion=2&limit=3`);
  const hit = (s.search ?? [])[0];
  if (!hit) return 'wd: нет сущности';
  const e = await getJson(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${hit.id}&format=json&formatversion=2&props=claims`);
  const ent = e.entities?.[hit.id];
  const p345 = ent?.claims?.P345?.[0]?.mainsnak?.datavalue?.value ?? null;
  const p577 = ent?.claims?.P577?.[0]?.mainsnak?.datavalue?.value ?? null;
  return `wd: ${hit.id} «${hit.label}» (${hit.description ?? ''}) imdb=${p345 ?? '-'} date=${p577 ?? '-'}`;
}

async function enSearch(query) {
  const url = new URL('https://en.wikipedia.org/w/api.php');
  url.searchParams.set('action', 'query');
  url.searchParams.set('list', 'search');
  url.searchParams.set('srsearch', query);
  url.searchParams.set('srlimit', '4');
  url.searchParams.set('format', 'json');
  url.searchParams.set('formatversion', '2');
  const data = await getJson(url);
  return (data.query?.search ?? []).map((s) => s.title).join(' | ') || '(пусто)';
}

async function omdbId(id) {
  const url = new URL('https://www.omdbapi.com/');
  url.searchParams.set('i', id);
  url.searchParams.set('plot', 'short');
  url.searchParams.set('apikey', '75d30c69');
  const data = await getJson(url);
  if (data.Error) return `(ошибка: ${data.Error})`;
  return `${data.imdbID} | ${data.Title} (${data.Year}) | dir: ${data.Director} | ${data.Country} | ${data.Genre}`;
}

const ruTitles = [
  'За нас с вами',
  'Цвет ночи',
  'Полицейский седан',
  'Военный ныряльщик',
  'Айта (фильм)',
  'Бык (фильм, 2019)',
  'Дилер 2',
  'Жить (фильм, 2012)',
  'В августе 44-го…',
  'Момент истины (В августе 44-го…)',
  'Дурак (фильм)',
  'Привидение',
  'Привидение (фильм, 1990)',
];

for (const t of ruTitles) {
  console.log('\n== RU ==', t);
  console.log('  extract:', await ruExtract(t));
  await sleep(900);
  console.log(' ', await wdImdb(t.replace(/ \(фильм.*\)$/, '')));
  await sleep(900);
}

console.log('\n== RU search ==');
for (const q of ['Казнь фильм 2022', 'Молчание Скорсезе 2016', 'Дилер серия фильмов']) {
  console.log(`«${q}» →`, await ruExtract(q).catch(() => ''));
  await sleep(900);
}

console.log('\n== EN search ==');
for (const q of ['Plague Tale', 'The Walking Dead: A New Frontier', 'Lado Kvantania', 'Kvantania film', 'Mafia (video game)']) {
  console.log(`«${q}» →`, await enSearch(q));
  await sleep(900);
}

console.log('\n== OMDb ids ==');
for (const id of ['tt1663202', 'tt3606840', 'tt4151730', 'tt4503552', 'tt3774694', 'tt13266998', 'tt29763591', 'tt0109456']) {
  console.log(await omdbId(id));
  await sleep(250);
}