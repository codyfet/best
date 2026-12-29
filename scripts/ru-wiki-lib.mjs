const UA = 'RatingYearInReview/1.0 (personal project; contact: codyfet@mail.ru) node/22';
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function getJson(url) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(20000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      if (attempt === 2) throw err;
      await sleep(2000 * (attempt + 1));
    }
  }
}

export async function ruSearch(query) {
  const url = new URL('https://ru.wikipedia.org/w/api.php');
  url.searchParams.set('action', 'query');
  url.searchParams.set('list', 'search');
  url.searchParams.set('srsearch', query);
  url.searchParams.set('srlimit', '5');
  url.searchParams.set('format', 'json');
  url.searchParams.set('formatversion', '2');
  const data = await getJson(url);
  return (data.query?.search ?? []).map((s) => s.title);
}

export async function ruPage(title) {
  const url = new URL('https://ru.wikipedia.org/w/api.php');
  url.searchParams.set('action', 'query');
  url.searchParams.set('titles', title);
  url.searchParams.set('prop', 'extracts|pageprops');
  url.searchParams.set('explaintext', '1');
  url.searchParams.set('format', 'json');
  url.searchParams.set('formatversion', '2');
  const data = await getJson(url);
  const page = data.query?.pages?.[0];
  if (!page || page.missing !== undefined) return null;
  return { extract: page.extract || null, qid: page.pageprops?.wikibase_item || null };
}

export async function imdbFromQid(qid) {
  const data = await getJson(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${encodeURIComponent(qid)}&format=json&formatversion=2`);
  const ent = data.entities?.[qid];
  if (!ent) return null;
  for (const claim of ent.claims?.P345 ?? []) {
    const value = claim.mainsnak?.datavalue?.value;
    if (typeof value === 'string') {
      const m = value.match(/tt\d+/);
      if (m) return m[0];
    }
  }
  return null;
}

const END_HEADERS = new Set([
  'В ролях', 'Производство', 'Награды и номинации', 'Награды', 'Критика', 'Реакция',
  'Приём', 'Оценка', 'Факты', 'Интересные факты', 'См. также', 'Ссылки',
  'История съёмок', 'Ход съёмок', 'Саундтрек', 'Примечания', 'Литература',
]);

function bareHeading(t) {
  return t.replace(/^=+\s*/, '').replace(/\s*=+$/, '').trim();
}

export function plotFromExtract(extract) {
  if (!extract) return null;
  const lines = extract.split('\n');
  const isHeading = (t) => /^=+/.test(t);
  let start = -1;
  for (let i = 0; i < lines.length; i++) {
    const t = lines[i].trim();
    if (isHeading(t)) {
      const h = bareHeading(t);
      if (['Сюжет', 'Содержание', 'Фабула', 'Описание сюжета', 'Краткое содержание', 'Синопсис'].includes(h)) { start = i + 1; break; }
    }
  }
  if (start < 0) return null;
  const body = [];
  for (let i = start; i < lines.length; i++) {
    const t = lines[i].trim();
    if (!t) continue;
    if (isHeading(t)) {
      const h = bareHeading(t);
      const level = (t.match(/^=/g) || []).length;
      if (level === 2 || END_HEADERS.has(h)) break;
      continue;
    }
    body.push(t);
  }
  let text = body.join(' ').replace(/\s+/g, ' ').trim();
  if (text.length > 1200) {
    const cut = text.slice(0, 1200);
    const lastSentence = cut.lastIndexOf('. ');
    text = lastSentence > 400 ? cut.slice(0, lastSentence + 1) : cut.slice(0, 1197) + '…';
  }
  return text || null;
}

export async function articleRelevant(extract, qid, imdbId, years) {
  if (qid && imdbId) {
    const pid = await imdbFromQid(qid);
    if (pid) return pid === imdbId;
  }
  const lead = extract.slice(0, 1500);
  const hasYear = !years || years.some((y) => lead.includes(y));
  const hasFilmWord = /фильм|картина|лента|сериал/.test(extract.slice(0, 800));
  return hasYear && hasFilmWord;
}