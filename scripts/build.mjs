import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { OMDB_API_KEY } from './omdb-key.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DATA_DIR = join(ROOT, 'data');
const CACHE_DIR = join(ROOT, 'cache');
const POSTERS_DIR = join(ROOT, 'docs', 'posters');
const OUT_FILE = join(ROOT, 'docs', 'data.json');

for (const dir of [CACHE_DIR, POSTERS_DIR, join(ROOT, 'docs')]) {
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
}

async function fetchOmdb(imdbId) {
  const cachePath = join(CACHE_DIR, `${imdbId}.json`);
  if (existsSync(cachePath)) {
    return JSON.parse(readFileSync(cachePath, 'utf8'));
  }
  const res = await fetch(
    `https://www.omdbapi.com/?i=${imdbId}&plot=short&apikey=${OMDB_API_KEY}`
  );
  const data = await res.json();
  if (data.Error) throw new Error(`OMDb ${imdbId}: ${data.Error}`);
  writeFileSync(cachePath, JSON.stringify(data, null, 2));
  return data;
}

async function fetchPoster(imdbId, posterUrl) {
  if (!posterUrl || posterUrl === 'N/A') return null;
  const ext = posterUrl.split('.').pop().split('?')[0] || 'jpg';
  const posterPath = join(POSTERS_DIR, `${imdbId}.${ext}`);
  if (existsSync(posterPath)) return `posters/${imdbId}.${ext}`;
  const res = await fetch(posterUrl);
  if (!res.ok) {
    console.warn(`Постер ${imdbId}: HTTP ${res.status} — останется заглушка`);
    return null;
  }
  const buf = Buffer.from(await res.arrayBuffer());
  writeFileSync(posterPath, buf);
  return `posters/${imdbId}.${ext}`;
}

const years = [];

for (const file of readdirSync(DATA_DIR).filter((f) => f.endsWith('.json')).sort()) {
  const yearData = JSON.parse(readFileSync(join(DATA_DIR, file), 'utf8'));
  const items = [];

  for (const item of yearData.items) {
    if (item.type !== 'movie') {
      console.warn(`Пропущен неизвестный тип: ${item.type} (${item.ruTitle ?? item.imdbId})`);
      continue;
    }
    const d = await fetchOmdb(item.imdbId);
    const poster = await fetchPoster(item.imdbId, d.Poster);
    items.push({
      imdbId: item.imdbId,
      ruTitle: item.ruTitle,
      title: d.Title,
      year: d.Year,
      runtime: d.Runtime,
      genre: d.Genre,
      director: d.Director,
      actors: d.Actors,
      imdbRating: d.imdbRating,
      imdbVotes: d.imdbVotes,
      plot: d.Plot,
      poster,
    });
    console.log(`OK ${item.imdbId} — ${d.Title} (${d.Year})`);
  }

  years.push({ year: yearData.year, items });
}

years.sort((a, b) => b.year - a.year);
writeFileSync(OUT_FILE, JSON.stringify(years, null, 2));
console.log(`\nГотово: ${OUT_FILE} (${years.length} год(а), ${years.reduce((s, y) => s + y.items.length, 0)} фильмов)`);