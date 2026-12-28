const UA = 'RatingYearInReview/1.0 (personal project; contact: codyfet@mail.ru) node/22';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 1. Повторная проверка RAWG (чёрный список динамический)
try {
  const res = await fetch('https://api.rawg.io/api/games?search=doom', {
    headers: { 'User-Agent': UA },
    signal: AbortSignal.timeout(10000),
  });
  console.log('RAWG повтор:', res.status);
} catch (err) {
  console.log('RAWG повтор: ОШИБКА —', err.cause?.code || err.message);
}

await sleep(1500);

// 2. Обложка из отрендеренного инфобокса en.wikipedia
async function coverFromInfobox(title) {
  const url = new URL('https://en.wikipedia.org/w/api.php');
  url.searchParams.set('action', 'parse');
  url.searchParams.set('page', title);
  url.searchParams.set('prop', 'text');
  url.searchParams.set('redirects', '1');
  url.searchParams.set('format', 'json');
  url.searchParams.set('formatversion', '2');
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  const html = data.parse?.text ?? '';
  const m = html.match(/<table[^>]*class="[^"]*infobox[^"]*"[^>]*>[\s\S]*?<img[^>]*src="([^"]+)"/);
  return m ? m[1] : null;
}

for (const t of ['Red Dead Redemption 2', 'Doom (1993 video game)', 'The Elder Scrolls V: Skyrim']) {
  try {
    const cover = await coverFromInfobox(t);
    console.log(`${t}: ${cover ?? '(нет обложки в инфобоксе)'}`);
  } catch (err) {
    console.log(`${t}: ОШИБКА — ${err.message}`);
  }
  await sleep(1500);
}