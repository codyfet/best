import { ruPage, imdbFromQid, sleep } from './ru-wiki-lib.mjs';

const TARGETS = [
  ['tt0395169', ['Отель Руанда', 'Отель «Руанда»']],
  ['tt0780504', ['Драйв (фильм)', 'Драйв (фильм, 2011)']],
  ['tt0112641', ['Казино (фильм)', 'Казино (фильм, 1995)']],
  ['tt0119250', ['Фейерверк (фильм, 1997)']],
  ['tt0069068', ['Печки-лавочки']],
  ['tt6304162', ['Нелюбовь', 'Нелюбовь (фильм)']],
];

for (const [imdbId, titles] of TARGETS) {
  for (const title of titles) {
    const page = await ruPage(title);
    await sleep(900);
    if (!page?.extract) { console.log(`${title}: missing`); continue; }
    let pid = '-';
    if (page.qid) { pid = (await imdbFromQid(page.qid)) ?? 'none'; await sleep(300); }
    console.log(`\n### ${title} | qid=${page.qid} | P345=${pid} (${pid === imdbId ? 'MATCH' : 'no'})`);
    const lines = page.extract.split('\n');
    for (const l of lines) {
      const t = l.trim();
      if (/^=+/.test(t)) console.log(`  H [${t}]`);
    }
  }
}
console.log('\n== probe4 done ==');