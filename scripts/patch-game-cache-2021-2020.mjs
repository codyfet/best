import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const CACHE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'cache');
const UA = 'RatingYearInReview/1.0 (personal project; contact: codyfet@mail.ru) node/22';

async function ruExtract(query) {
  const url = new URL('https://ru.wikipedia.org/w/api.php');
  url.searchParams.set('action', 'query');
  url.searchParams.set('generator', 'search');
  url.searchParams.set('gsrsearch', query);
  url.searchParams.set('gsrlimit', '1');
  url.searchParams.set('prop', 'extracts');
  url.searchParams.set('exintro', '1');
  url.searchParams.set('explaintext', '1');
  url.searchParams.set('redirects', '1');
  url.searchParams.set('format', 'json');
  url.searchParams.set('formatversion', '2');
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) return null;
  const data = await res.json();
  return data.query?.pages?.[0]?.extract?.trim() || null;
}

const RU_INSIDE_FALLBACK =
  'Inside — сюрреалистичная головоломка-платформер, разработанная датской студией Playdead и выпущенная в 2016 году. ' +
  'Мальчик пробирается через тайную организацию, превращающую детей в послушных марионеток, и пытается раскрыть её цели. ' +
  'Игра — духовный наследник Limbo (2010), также созданного Playdead.';

const ruInside = await ruExtract('Inside игра Playdead головоломка');
const insidePlot = ruInside && /Playdead|головолом|платформ/i.test(ruInside) ? ruInside : RU_INSIDE_FALLBACK;

const patches = {
  'game-until-dawn.json': {
    developer: 'Supermassive Games',
    genre: 'survival horror, interactive drama',
  },
  'game-a-way-out.json': {
    developer: 'Hazelight Studios',
    genre: 'action-adventure game',
  },
  'game-inside-video-game.json': {
    developer: 'Playdead Studios',
    genre: 'puzzle video game, adventure game',
    ruPlot: insidePlot,
  },
  'game-far-cry-5.json': {
    developer: 'Ubisoft Montreal',
  },
  'game-magic-the-gathering-arena.json': {
    developer: 'Wizards of the Coast',
  },
  'game-red-dead-redemption-2.json': {
    developer: 'Rockstar Games',
    genre: 'action-adventure game, open world',
  },
  'game-worms-1995-video-game.json': {
    developer: 'Team17',
    genre: 'turn-based strategy video game',
  },
  'game-erica-video-game.json': {
    developer: 'Flavourworks',
    genre: 'interactive film',
  },
};

for (const [file, fields] of Object.entries(patches)) {
  const path = join(CACHE_DIR, file);
  const data = JSON.parse(readFileSync(path, 'utf8'));
  Object.assign(data, fields);
  writeFileSync(path, JSON.stringify(data, null, 2));
  console.log(`patched ${file}`);
}
console.log('inside ruPlot source:', ruInside && /Playdead|головолом|платформ/i.test(ruInside) ? 'ru.wiki' : 'handwritten');