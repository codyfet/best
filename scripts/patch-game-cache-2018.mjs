import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const CACHE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'cache');

const patches = {
  'game-the-last-of-us-video-game.json': {
    developer: 'Naughty Dog',
    genre: 'action-adventure game, survival horror',
  },
  'game-far-cry-3.json': {
    developer: 'Ubisoft Montreal',
  },
  'game-red-dead-redemption.json': {
    developer: 'Rockstar San Diego',
  },
  'game-the-walking-dead-michonne.json': {
    developer: 'Telltale Games',
    genre: 'graphic adventure game',
  },
  'game-remember-me-video-game.json': {
    developer: 'Dontnod Entertainment',
    genre: 'action-adventure game, third-person shooter',
  },
};

for (const [file, fields] of Object.entries(patches)) {
  const path = join(CACHE_DIR, file);
  const data = JSON.parse(readFileSync(path, 'utf8'));
  Object.assign(data, fields);
  writeFileSync(path, JSON.stringify(data, null, 2));
  console.log(`patched ${file}`);
}