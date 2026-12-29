import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CACHE_DIR = join(ROOT, 'cache');
const POSTERS_DIR = join(ROOT, 'docs', 'posters');
const yearFiles = process.argv.slice(2);

function slugify(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function posterExists(base) {
  return readdirSync(POSTERS_DIR).some((f) => f.startsWith(base + '.'));
}

for (const yearFile of yearFiles) {
  const data = JSON.parse(readFileSync(join(ROOT, 'data', yearFile), 'utf8'));
  console.log(`\n######## ${yearFile} ########`);
  for (const item of data.items) {
    if (item.type === 'movie') {
      const c = JSON.parse(readFileSync(join(CACHE_DIR, `${item.imdbId}.json`), 'utf8'));
      const poster = posterExists(item.imdbId);
      console.log(`\n[FILM] ${item.imdbId} ${item.ruTitle} -> ${c.Title} (${c.Year}) dir=${c.Director} poster=${poster ? 'yes' : 'NO'} rating=${c.imdbRating}`);
    } else {
      const slug = slugify(item.wikiTitle);
      const c = JSON.parse(readFileSync(join(CACHE_DIR, `game-${slug}.json`), 'utf8'));
      const poster = posterExists(`game-${slug}`);
      console.log(`\n[GAME] ${item.wikiTitle} (completed=${!!item.completed})`);
      console.log(`   year=${c.year} dev=${c.developer} genre=${c.genre} cover=${poster ? 'yes' : 'NO'} (${c.coverUrl ? 'url ok' : 'url NULL'})`);
      console.log(`   ruPlot: ${(c.ruPlot || 'NULL').slice(0, 150).replace(/\n/g, ' ')}`);
    }
  }
}