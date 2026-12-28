import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const CACHE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'cache');

const patches = {
  'game-wreckfest.json': {
    year: '2018',
    developer: 'Bugbear Entertainment',
  },
  'game-balatro.json': {
    developer: 'LocalThunk',
    genre: 'roguelike, deck-building',
  },
  'game-rogue-legacy.json': {
    genre: 'platform game, roguelite',
  },
};

for (const [file, fields] of Object.entries(patches)) {
  const path = join(CACHE_DIR, file);
  const data = JSON.parse(readFileSync(path, 'utf8'));
  Object.assign(data, fields);
  writeFileSync(path, JSON.stringify(data, null, 2));
  console.log(`patched ${file}`);
}