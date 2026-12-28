import { writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'docs', 'posters', 'tt0083004.jpg');
const FILE_TITLE = 'Файл:Постер_фильма_«Родня»_(СССР,_1981).jpg';

const api = new URL('https://ru.wikipedia.org/w/api.php');
api.searchParams.set('action', 'query');
api.searchParams.set('titles', FILE_TITLE);
api.searchParams.set('prop', 'imageinfo');
api.searchParams.set('iiprop', 'url');
api.searchParams.set('format', 'json');
api.searchParams.set('formatversion', '2');

const res = await fetch(api, { headers: { 'User-Agent': 'rating-site/1.0 (personal project)' } });
const data = await res.json();
const page = Array.isArray(data?.query?.pages) ? data.query.pages[0] : Object.values(data?.query?.pages ?? {})[0];
const url = page?.imageinfo?.[0]?.url;

if (!url) {
  console.error('URL постера не найден:', JSON.stringify(data).slice(0, 300));
  process.exit(1);
}
console.log('Постер:', url);

const img = await fetch(url, { headers: { 'User-Agent': 'rating-site/1.0 (personal project)' } });
if (!img.ok) {
  console.error('Скачивание не удалось: HTTP', img.status);
  process.exit(1);
}
const buf = Buffer.from(await img.arrayBuffer());
writeFileSync(OUT, buf);
console.log(`Сохранено: ${OUT} (${(buf.length / 1024).toFixed(0)} КБ)`);