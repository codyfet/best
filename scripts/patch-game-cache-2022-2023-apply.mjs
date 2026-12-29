import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const CACHE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'cache');
const UA = 'RatingYearInReview/1.0 (personal project; contact: codyfet@mail.ru) node/22';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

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
  const page = data.query?.pages?.[0];
  return page?.extract?.trim() || null;
}

const RU_ISAAC = await ruExtract('Binding of Isaac');
await sleep(1000);
const RU_MURDERED = await ruExtract('Murdered Soul Suspect');
await sleep(1000);
const RU_ACNH = await ruExtract('Animal Crossing New Horizons');

const RU_ACNH_FALLBACK =
  'Animal Crossing: New Horizons — life simulation, разработанная и изданная компанией Nintendo в 2020 году для Nintendo Switch. ' +
  'Игрок переезжает на необитаемый остров, обустраивает его и знакомится с пушистыми соседями. ' +
  'Игра стала одним из самых продаваемых развлечений для Nintendo Switch.';

const patches = {
  'game-god-of-war-2018-video-game.json': {
    developer: 'SIE Santa Monica Studio',
    genre: 'action-adventure game',
  },
  'game-the-binding-of-isaac-rebirth.json': {
    developer: 'Edmund McMillen',
    genre: 'roguelike',
    ruPlot: RU_ISAAC,
  },
  'game-the-quarry-video-game.json': {
    developer: 'Supermassive Games',
    genre: 'survival horror, interactive drama',
  },
  'game-f1-2021-video-game.json': {
    developer: 'Codemasters',
    genre: 'racing game',
  },
  'game-it-takes-two-video-game.json': {
    developer: 'Hazelight Studios',
    genre: 'action-adventure game, platform game',
    ruPlot:
      'It Takes Two — кооперативное приключение в жанре action-adventure, разработанное студией Hazelight Studios ' +
      'и изданное Electronic Arts в 2021 году. Кампания рассчитана строго на двух игроков: один проходит её локально ' +
      'или онлайн в паре с другом. Герои — муж и жена Кори и Мэй, превращённые в кукол, — проходят через череду ' +
      'превращений и испытаний, пытаясь вернуться к человеческому облику. На The Game Awards 2021 игра получила ' +
      'премию в категории «Игра года».',
  },
  'game-life-is-strange-true-colors.json': {
    developer: 'Deck Nine',
    ruPlot:
      'Life Is Strange: True Colors — графическая приключенческая игра, разработанная студией Deck Nine ' +
      'и изданная Square Enix в 2021 году. Главная героиня Алекс Чен, способная ощущать и управлять эмоциями ' +
      'других людей, переезжает в горнодобывающий городок Хейвен Спрингс и пытается раскрыть обстоятельства ' +
      'гибели своего брата. Игра получила положительные оценки за сюжет и проработанных персонажей.',
  },
  'game-vampire-the-masquerade-swansong.json': {
    developer: 'Big Blue Bubble',
  },
  'game-astro-s-playroom.json': {
    developer: 'Team Asobi',
  },
  'game-stray-video-game.json': {
    developer: 'BlueTwelve Studio',
    genre: 'adventure game',
  },
  'game-murdered-soul-suspect.json': {
    ruPlot: RU_MURDERED,
  },
  'game-animal-crossing-new-horizons.json': {
    ruPlot: RU_ACNH ?? RU_ACNH_FALLBACK,
  },
};

for (const [file, fields] of Object.entries(patches)) {
  const path = join(CACHE_DIR, file);
  const data = JSON.parse(readFileSync(path, 'utf8'));
  for (const [k, v] of Object.entries(fields)) {
    if (v === null || v === undefined) continue;
    data[k] = v;
  }
  writeFileSync(path, JSON.stringify(data, null, 2));
  console.log(`patched ${file}`);
}