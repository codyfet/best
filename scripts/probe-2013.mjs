import { OMDB_API_KEY } from './omdb-key.mjs';
import { ruSearch, ruPage, imdbFromQid, sleep } from './ru-wiki-lib.mjs';

const IDS = ['tt0118715', 'tt0081505', 'tt0468569', 'tt1386697', 'tt1250777', 'tt0489270'];
for (const id of IDS) {
  const res = await fetch(`https://www.omdbapi.com/?i=${id}&apikey=${OMDB_API_KEY}`);
  const d = await res.json();
  console.log(`${id}: ${d.Title} (${d.Year}) ${d.Director ?? ''}`);
  await sleep(300);
}

const RU = ['Шерлок', 'Джанго', 'Церемония', 'Беспредел'];
for (const ruTitle of RU) {
  const results = await ruSearch(ruTitle);
  await sleep(900);
  console.log(`\nRU ${ruTitle}: ${results.slice(0, 5).join(' | ')}`);
  for (const title of results.slice(0, 5)) {
    const page = await ruPage(title);
    await sleep(900);
    let pid = '-';
    if (page?.qid) { pid = (await imdbFromQid(page.qid)) ?? 'none'; await sleep(300); }
    console.log(`  ${title} | qid=${page?.qid ?? '-'} | P345=${pid} | extract=${page?.extract ? page.extract.length : 0}`);
  }
}
console.log('\n== probe 2013 done ==');