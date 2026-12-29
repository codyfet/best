import { OMDB_API_KEY } from './omdb-key.mjs';
import { ruSearch, ruPage, imdbFromQid, sleep } from './ru-wiki-lib.mjs';

const OMDB = [
  ['2017 Рожденный 4 июля', 'Born on the Fourth of July'],
  ['2017 Прочь', 'Get Out'],
  ['2017 Окно во двор', 'Rear Window'],
  ['2017 Чужой: завет', 'Alien: Covenant'],
  ['2017 Звездные войны 8', 'Star Wars: The Last Jedi'],
  ['2017 Нелюбовь', 'Loveless'],
  ['2016 Летят журавли', 'The Cranes Are Flying'],
  ['2016 Мадам Бовари', 'Madame Bovary'],
  ['2016 Омерзительная восьмерка', 'The Hateful Eight'],
  ['2016 Осенний марафон', 'Autumn Marathon'],
  ['2016 Звездные войны 7', 'Star Wars: The Force Awakens'],
  ['2016 Китайский квартал', 'Chinatown'],
  ['2016 Зверополис', 'Zootopia'],
  ['2015 Безумный макс: Дорога ярости', 'Mad Max: Fury Road'],
  ['2015 Бегущий по лезвию', 'Blade Runner'],
  ['2015 Робот по имени Чаппи', 'Chappie'],
  ['2015 Казино', 'Casino'],
  ['2015 Рэмбо 1', 'First Blood'],
  ['2015 Имя розы', 'The Name of the Rose'],
  ['2015 Безумный Макс 1', 'Mad Max'],
  ['2014 Однажды в Америке', 'Once Upon a Time in America'],
  ['2014 Отель Руанда', 'Hotel Rwanda'],
  ['2014 Волк с Уолл-стрит', 'The Wolf of Wall Street'],
  ['2014 Рокки', 'Rocky'],
  ['2014 Интерстеллар', 'Interstellar'],
  ['2014 Обливион', 'Oblivion'],
  ['2014 Пленницы', 'Prisoners'],
  ['2014 Грань будущего', 'Edge of Tomorrow'],
  ['2014 Таксист', 'Taxi Driver'],
  ['2014 Исчезнувшая', 'Gone Girl'],
  ['2014 Драйв', 'Drive'],
  ['2014 Рейд 1', 'The Raid'],
  ['2014 Телекинез', 'Carrie'],
  ['2014 Сквозь снег', 'Snowpiercer'],
];

for (const [label, query] of OMDB) {
  const url = `https://www.omdbapi.com/?s=${encodeURIComponent(query)}&type=movie&apikey=${OMDB_API_KEY}`;
  const res = await fetch(url);
  const data = await res.json();
  const rows = (data.Search ?? []).slice(0, 3).map((x) => `${x.Title} (${x.Year}) ${x.imdbID}`);
  console.log(`OMDB ${label} <- "${query}": ${rows.join(' | ') || data.Error || 'no results'}`);
  await sleep(400);
}

const RU = [
  'Преследование', 'Печки лавочки', 'Преисподняя', 'Роковое искупление', 'Хардкор',
  'Головокружение', 'Вор', 'Фейерверк', 'Набережная орфевр', 'Патруль времени',
  'Взлетная полоса', 'Отвязные каникулы',
];

for (const ruTitle of RU) {
  const results = await ruSearch(ruTitle);
  await sleep(900);
  console.log(`\nRU ${ruTitle}: ${results.slice(0, 4).join(' | ')}`);
  for (const title of results.slice(0, 4)) {
    const page = await ruPage(title);
    await sleep(900);
    let pid = '-';
    if (page?.qid) {
      pid = (await imdbFromQid(page.qid)) ?? 'none';
      await sleep(300);
    }
    console.log(`  ${title} | qid=${page?.qid ?? '-'} | P345=${pid} | extract=${page?.extract ? page.extract.length : 0}`);
  }
}
console.log('\n== identify done ==');