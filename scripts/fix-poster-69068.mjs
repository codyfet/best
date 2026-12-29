import { writeFileSync } from 'node:fs';

const UA = 'RatingYearInReview/1.0 (personal project; contact: codyfet@mail.ru) node/22';
const url = 'https://ru.wikipedia.org/w/api.php?action=parse&page=' + encodeURIComponent('Печки-лавочки') + '&prop=text&format=json&formatversion=2&redirects=1';
const res = await fetch(url, { headers: { 'User-Agent': UA } });
const data = await res.json();
const html = data.parse?.text ?? '';
const m = html.match(/<table[^>]*class="[^"]*infobox[^"]*"[^>]*>[\s\S]*?<img[^>]*src="([^"]+)"/);
let img = m ? m[1] : null;
if (!img) {
  const m2 = html.match(/<img[^>]*src="([^"]+)"[^>]*>/);
  img = m2 ? m2[1] : null;
}
if (!img) { console.log('no image in article'); process.exit(1); }
if (img.startsWith('//')) img = 'https:' + img;
img = img.replace(/^https:\/\/thumb\.wikimedia\.org/, 'https://upload.wikimedia.org').replace(/\/thumb\/(.+)\/\d+px-[^/]+$/, '/$1');
const ext = (img.split('.').pop() || 'jpg').toLowerCase();
const r2 = await fetch(img, { headers: { 'User-Agent': UA } });
if (!r2.ok) { console.log('download HTTP ' + r2.status); process.exit(1); }
const buf = Buffer.from(await r2.arrayBuffer());
writeFileSync(new URL('../docs/posters/tt0069068.' + ext, import.meta.url), buf);
console.log(`saved ${img} -> docs/posters/tt0069068.${ext} (${buf.length} bytes)`);