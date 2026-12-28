const targets = [
  ['RAWG (api)', 'https://api.rawg.io/api/games?search=doom'],
  ['RAWG (сайт)', 'https://rawg.io/'],
  ['BigBox', 'https://api.bigbox.sh/games/search?q=doom'],
  ['BigBox v2', 'https://bigboxV2.onrender.com/games?q=doom'],
  ['Steam search', 'https://store.steampowered.com/api/storesearch/?term=doom&l=russian&cc=ru'],
  ['IGDB (oauth)', 'https://id.twitch.tv/oauth2/validate'],
];

for (const [name, url] of targets) {
  try {
    const controller = AbortSignal.timeout(10000);
    const res = await fetch(url, { signal: controller, headers: { 'User-Agent': 'rating-site/1.0' } });
    const body = (await res.text()).slice(0, 80).replace(/\n/g, ' ');
    console.log(`${name}: HTTP ${res.status} — ${body}`);
  } catch (err) {
    console.log(`${name}: ОШИБКА — ${err.cause?.code || err.message}`);
  }
}