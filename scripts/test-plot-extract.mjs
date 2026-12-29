import { ruSearch, ruPage, plotFromExtract, articleRelevant, sleep } from './ru-wiki-lib.mjs';

const tests = [
  ['Тихое место', 'tt6644200', ['2017', '2018', '2019']],
  ['Манхэттен', 'tt0079522', ['1978', '1979', '1980']],
  ['Ирландец', 'tt1302006', ['2018', '2019', '2020']],
  ['Нация убийц', 'tt6205872', ['2017', '2018', '2019']],
  ['Жвалы', 'tt10375106', ['2019', '2020', '2021']],
  ['Романтики 303', 'tt5451118', ['2015', '2016', '2017']],
  ['Черная бабочка', 'tt2090465', ['2003', '2004', '2005']],
];

for (const [ruTitle, imdbId, years] of tests) {
  const candidates = [...new Set([...(await ruSearch(ruTitle)).slice(0, 2), `${ruTitle} (фильм)`])];
  await sleep(900);
  console.log(`\n### ${ruTitle} (${imdbId}) | candidates: ${candidates.join(' | ')}`);
  for (const title of candidates) {
    const page = await ruPage(title);
    await sleep(900);
    if (!page?.extract) { console.log(`  -- ${title}: no extract`); continue; }
    const rel = await articleRelevant(page.extract, page.qid, imdbId, years);
    const plot = rel ? plotFromExtract(page.extract) : null;
    console.log(`  -- ${title}: qid=${page.qid} rel=${rel} ${plot ? `PLOT ${plot.length}: ${plot.slice(0, 160)}` : 'no plot'}`);
    if (plot) break;
  }
}