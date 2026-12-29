import { ruPage, imdbFromQid, sleep } from './ru-wiki-lib.mjs';

for (const title of ['Церемония (фильм)', 'Шерлок Холмс (фильм, 2009)', 'Шерлок-джуниор', 'Беспредел (фильм, 1989)']) {
  const page = await ruPage(title);
  await sleep(900);
  if (!page?.extract) { console.log(`${title}: missing`); continue; }
  let pid = '-';
  if (page.qid) { pid = (await imdbFromQid(page.qid)) ?? 'none'; await sleep(300); }
  console.log(`\n### ${title} | qid=${page.qid} | P345=${pid}`);
  console.log(page.extract.slice(0, 300).replace(/\s+/g, ' '));
}