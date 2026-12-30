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

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const UA = 'RatingYearInReview/1.0 (personal project; contact: codyfet@mail.ru) node/22';

// Корпоративная сеть периодически рвёт соединения — с ретраями и таймаутом
async function fetchWithRetry(url, options = {}, retries = 3) {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fetch(url, { ...options, signal: AbortSignal.timeout(20000) });
    } catch (err) {
      lastErr = err;
      if (attempt < retries) await sleep(2000 * (attempt + 1));
    }
  }
  throw lastErr;
}

// ---------- Фильмы: OMDb ----------

async function fetchOmdb(imdbId) {
  const cachePath = join(CACHE_DIR, `${imdbId}.json`);
  if (existsSync(cachePath)) {
    return JSON.parse(readFileSync(cachePath, 'utf8'));
  }
  const res = await fetchWithRetry(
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
  try {
    const res = await fetchWithRetry(posterUrl);
    if (!res.ok) {
      console.warn(`Постер ${imdbId}: HTTP ${res.status} — останется заглушка`);
      return null;
    }
    const buf = Buffer.from(await res.arrayBuffer());
    writeFileSync(posterPath, buf);
    return `posters/${imdbId}.${ext}`;
  } catch (err) {
    console.warn(`Постер ${imdbId}: ${err.message} — останется заглушка`);
    return null;
  }
}

// ---------- Игры: Wikipedia + Wikidata ----------

async function wikiQuery(lang, params) {
  const url = new URL(`https://${lang}.wikipedia.org/w/api.php`);
  url.searchParams.set('format', 'json');
  url.searchParams.set('formatversion', '2');
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetchWithRetry(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`wiki ${lang}: HTTP ${res.status}`);
  return res.json();
}

async function wdQuery(params) {
  const url = new URL('https://www.wikidata.org/w/api.php');
  url.searchParams.set('format', 'json');
  url.searchParams.set('formatversion', '2');
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetchWithRetry(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`wikidata: HTTP ${res.status}`);
  return res.json();
}

function slugify(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

async function getGameCover(wikiTitle) {
  const data = await wikiQuery('en', {
    action: 'parse', page: wikiTitle, prop: 'text', redirects: '1',
  });
  const html = data.parse?.text ?? '';
  const m = html.match(/<table[^>]*class="[^"]*infobox[^"]*"[^>]*>[\s\S]*?<img[^>]*src="([^"]+)"/);
  if (!m) return null;
  let u = m[1].split('?')[0];
  if (u.startsWith('//')) u = 'https:' + u;
  u = u.replace(/^https:\/\/thumb\.wikimedia\.org/, 'https://upload.wikimedia.org');
  u = u.replace(/\/thumb\/(.+)\/\d+px-[^/]+$/, '/$1');
  return u;
}

async function getWikidataMeta(wikiTitle) {
  const s = await wdQuery({
    action: 'wbsearchentities', search: wikiTitle, language: 'en', limit: '1', type: 'item',
  });
  const qid = s.search?.[0]?.id;
  if (!qid) return { qid: null, developer: null, genre: null };
  await sleep(1000);
  const e = await wdQuery({ action: 'wbgetentities', ids: qid, props: 'claims' });
  const claims = e.entities?.[qid]?.claims ?? {};

  const devRef = claims.P178?.[0]?.mainsnak?.datavalue?.value?.id;
  const genreRefs = (claims.P136 ?? [])
    .map((c) => c.mainsnak?.datavalue?.value?.id)
    .filter(Boolean);
  const ids = [devRef, ...genreRefs].filter(Boolean);

  const labels = {};
  if (ids.length) {
    await sleep(1000);
    const le = await wdQuery({
      action: 'wbgetentities', ids: ids.join('|'), props: 'labels', languages: 'en|ru',
    });
    for (const [id, ent] of Object.entries(le.entities ?? {})) {
      labels[id] = ent.labels?.en?.value ?? ent.labels?.ru?.value ?? id;
    }
  }

  const pubDates = (claims.P577 ?? [])
    .map((c) => c.mainsnak?.datavalue?.value?.time)
    .filter(Boolean)
    .sort();

  return {
    qid,
    year: pubDates[0] ? pubDates[0].slice(1, 5) : null,
    developer: devRef ? labels[devRef] ?? null : null,
    genre: genreRefs.map((id) => labels[id]).filter(Boolean).join(', ') || null,
  };
}

async function wikiExtract(lang, query) {
  const data = await wikiQuery(lang, {
    action: 'query', generator: 'search', gsrsearch: query, gsrlimit: '1',
    prop: 'extracts', exintro: '1', explaintext: '1', redirects: '1',
  });
  const page = data.query?.pages?.[0];
  return page?.extract?.trim() || null;
}

function yearFromText(text) {
  if (!text) return null;
  const firstSentence = text.slice(0, 400);
  const m = firstSentence.match(/\b(19[89]\d|20[0-2]\d)\b/);
  return m ? m[1] : null;
}

async function fetchGame(item) {
  const slug = slugify(item.wikiTitle);
  const cachePath = join(CACHE_DIR, `game-${slug}.json`);
  if (existsSync(cachePath)) {
    return JSON.parse(readFileSync(cachePath, 'utf8'));
  }

  const coverUrl = await getGameCover(item.wikiTitle);
  await sleep(1000);
  const meta = await getWikidataMeta(item.wikiTitle);
  await sleep(1000);
  let ruPlot = await wikiExtract('ru', item.wikiTitle);
  if (!ruPlot && item.ruTitle && item.ruTitle !== item.wikiTitle) {
    await sleep(1000);
    ruPlot = await wikiExtract('ru', item.ruTitle);
  }
  await sleep(1000);
  const plotEn = await wikiExtract('en', item.wikiTitle);

  const data = {
    wikiTitle: item.wikiTitle,
    title: item.wikiTitle,
    year: yearFromText(plotEn) ?? meta.year ?? null,
    developer: meta.developer,
    genre: meta.genre,
    plot: plotEn,
    ruPlot,
    coverUrl,
  };
  writeFileSync(cachePath, JSON.stringify(data, null, 2));
  return data;
}

async function fetchGamePoster(slug, coverUrl) {
  if (!coverUrl) return null;
  const ext = (coverUrl.split('.').pop().split('?')[0] || 'jpg').toLowerCase();
  const posterPath = join(POSTERS_DIR, `game-${slug}.${ext}`);
  if (existsSync(posterPath)) return `posters/game-${slug}.${ext}`;
  try {
    const res = await fetchWithRetry(coverUrl, { headers: { 'User-Agent': UA } });
    if (!res.ok) {
      console.warn(`Обложка ${slug}: HTTP ${res.status} — останется заглушка`);
      return null;
    }
    const buf = Buffer.from(await res.arrayBuffer());
    writeFileSync(posterPath, buf);
    return `posters/game-${slug}.${ext}`;
  } catch (err) {
    console.warn(`Обложка ${slug}: ${err.message} — останется заглушка`);
    return null;
  }
}

// ---------- Сборка ----------

const years = [];

for (const file of readdirSync(DATA_DIR).filter((f) => f.endsWith('.json')).sort()) {
  const yearData = JSON.parse(readFileSync(join(DATA_DIR, file), 'utf8'));
  const items = [];

  for (const item of yearData.items) {
    if (item.type === 'movie' || item.type === 'series') {
      if (!item.imdbId) {
        items.push({
          type: item.type,
          imdbId: null,
          seasons: item.seasons ?? null,
          ruTitle: item.ruTitle,
          ruPlot: item.ruPlot,
          title: item.ruTitle,
          year: item.year ?? null,
          runtime: null,
          genre: item.genre ?? null,
          director: item.director ?? null,
          actors: null,
          imdbRating: null,
          imdbVotes: null,
          plot: null,
          poster: null,
        });
        console.log(`OK ${item.type === 'series' ? 'сериал' : 'фильм'} (без imdbId) ${item.ruTitle}`);
        continue;
      }
      const d = await fetchOmdb(item.imdbId);
      const poster = await fetchPoster(item.imdbId, d.Poster);
      items.push({
        type: item.type,
        imdbId: item.imdbId,
        seasons: item.seasons ?? null,
        ruTitle: item.ruTitle,
        ruPlot: item.ruPlot,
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
      console.log(`OK ${item.type === 'series' ? 'сериал' : 'фильм'} ${item.imdbId} — ${d.Title} (${d.Year})`);
    } else if (item.type === 'game') {
      const slug = slugify(item.wikiTitle);
      const g = await fetchGame(item);
      const poster = await fetchGamePoster(slug, g.coverUrl);
      items.push({
        type: 'game',
        ruTitle: item.ruTitle,
        title: g.title,
        year: g.year,
        genre: g.genre,
        developer: g.developer && !/^Q\d+$/.test(g.developer) ? g.developer : null,
        plot: g.plot,
        ruPlot: g.ruPlot,
        poster,
        completed: !!item.completed,
      });
      console.log(`OK игра ${item.wikiTitle} — ${g.year ?? '????'}, обложка: ${poster ?? 'нет'}`);
    } else {
      console.warn(`Пропущен неизвестный тип: ${item.type} (${item.ruTitle ?? item.imdbId})`);
    }
  }

  years.push({ year: yearData.year, items, notes: yearData.notes ?? null });
}

years.sort((a, b) => b.year - a.year);
writeFileSync(OUT_FILE, JSON.stringify(years, null, 2));
console.log(`\nГотово: ${OUT_FILE} (${years.length} год(а), ${years.reduce((s, y) => s + y.items.length, 0)} позиций)`);