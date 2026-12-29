import { ruSearch, ruPage, imdbFromQid, plotFromExtract, sleep } from './ru-wiki-lib.mjs';

const LEFT = [
  ['2018', 'Манхэтен', 'tt0079522'],
  ['2019', 'Романтики 303', 'tt5451118'],
  ['2019', 'Три товарища', 'tt0030865'],
  ['2019', 'Охота', 'tt2106476'],
  ['2019', 'Горько', 'tt3194532'],
  ['2021', 'Экстаз', 'tt8359848'],
  ['2021', 'Жвалы', 'tt10375106'],
  ['2021', 'Драка в блоке 99', 'tt5657856'],
  ['2022', 'Не смотрите наверх', 'tt11286314'],
  ['2022', 'Любовь', 'tt3774694'],
  ['2022', 'Жить', 'tt1706433'],
  ['2023', 'Молчание', 'tt0490215'],
  ['2023', 'Привидение', 'tt0099653'],
  ['2023', 'Бык', 'tt10409590'],
  ['2024', 'Виктория', 'tt4226388'],
  ['2024', 'Дочь', 'tt2416822'],
  ['2025', 'Варвар', 'tt15791034'],
  ['2025', 'Кто их пригласил?', 'tt17677178'],
  ['2025', 'Муха', 'tt0091064'],
  ['2025', 'Близкий человек', 'tt15353964'],
  ['2025', 'Beats', 'tt7524414'],
  ['2025', 'Катастрофа', 'tt2359024'],
];

for (const [file, ruTitle, imdbId] of LEFT) {
  const results = await ruSearch(ruTitle);
  await sleep(900);
  console.log(`\n### ${file}: ${ruTitle} (${imdbId})`);
  for (const title of results) {
    const page = await ruPage(title);
    await sleep(900);
    if (!page?.extract) { console.log(`  ${title}: no extract`); continue; }
    let pid = '-';
    let match = '?';
    if (page.qid) {
      const r = await imdbFromQid(page.qid);
      await sleep(300);
      pid = r ?? 'none';
      match = r === imdbId ? 'MATCH' : 'no';
    }
    const plot = plotFromExtract(page.extract);
    console.log(`  ${title} | qid=${page.qid ?? '-'} | P345=${pid} ${match} | plot=${plot ? plot.length : 0}`);
  }
}
console.log('\n== probe done ==');