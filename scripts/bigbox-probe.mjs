const targets = [
  ['LaunchBox主页', 'https://gamesdb.launchbox-app.com/'],
  ['LaunchBox search', 'https://gamesdb.launchbox-app.com/Games/search?query=doom'],
  ['LaunchBox graphql', 'https://gamesdb.launchbox-app.com/graphql'],
  ['MobyGames', 'https://api.mobygames.com/v1/games?api_key=test'],
  ['GiantBomb', 'https://www.giantbomb.com/api/search/?api_key=test&resources=game&query=doom&format=json'],
  ['Wikipedia REST', 'https://en.wikipedia.org/api/rest_v1/page/summary/Doom'],
];

for (const [name, url] of targets) {
  try {
    const controller = AbortSignal.timeout(12000);
    const res = await fetch(url, { signal: controller, headers: { 'User-Agent': 'rating-site/1.0' } });
    const body = (await res.text()).slice(0, 100).replace(/\n/g, ' ');
    console.log(`${name}: HTTP ${res.status} — ${body}`);
  } catch (err) {
    console.log(`${name}: ОШИБКА — ${err.cause?.code || err.message}`);
  }
}