import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const CACHE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'cache');

const patches = {
  'game-robocop-rogue-city.json': {
    developer: 'Teyon',
  },
  'game-alan-wake.json': {
    developer: 'Remedy Entertainment',
    genre: 'action-adventure, third-person shooter',
  },
  'game-astro-bot.json': {
    developer: 'Team Asobi',
    genre: 'platform game',
  },
  'game-five-nights-at-freddy-s-security-breach.json': {
    developer: 'Steel Wool Studios',
    ruPlot: 'Five Nights at Freddy’s: Security Breach — survival-horror 2021 года, разработанный студией Steel Wool Studios и изданный ScottGames. Это девятая основная часть серии и первая с открытым миром: действие происходит в огромном развлекательном комплексе Freddy Fazbear’s Mega Pizzaplex. Игрок берёт на себя роль мальчика по имени Грегори, которому нужно дожить до утра, спасаясь от враждебных аниматроников комплекса и ночного охранника. Игра вышла 16 декабря 2021 года на Windows, PlayStation 4 и PlayStation 5 и получила неоднозначные оценки: критики хвалили атмосферу и визуальный дизайн, но ругали игровой процесс и техническое состояние.',
  },
  'game-hot-wheels-unleashed.json': {
    ruPlot: 'Hot Wheels Unleashed — гоночная игра 2021 года, разработанная и изданная итальянской студией Milestone по мотивам серии гоночных машинок Hot Wheels компании Mattel. Игра вышла 30 сентября 2021 года на Nintendo Switch, PlayStation 4, PlayStation 5, Windows, Xbox One и Xbox Series X/S; версии для Amazon Luna и Stadia появились в июле и сентябре 2022 года. В октябре 2023 года вышло продолжение — Hot Wheels Unleashed 2: Turbocharged.',
  },
  'game-cuphead.json': {
    ruPlot: 'Cuphead — ран-н-ган-платформер 2017 года, независимо разработанный и изданный студией Studio MDHR. Cuphead и его брат Mugman проигрываются в казино и заключают сделку с дьяволом: чтобы оплатить долг, им предстоит собирать души сбежавших должников. Игра поддерживает кооператив на двоих и известна изматывающими сражениями с боссами. Весь визуал вручную нарисован в стиле американской «резиновой» анимации 1930-х годов, а саундтрек записан с живым большим оркестром. Cuphead получил всеобщее признание за художественный стиль, музыку и сложность и вошёл в число лучших игр 2017 года. В 2022 году вышли дополнение The Delicious Last Course и анимационный сериал The Cuphead Show!.',
  },
};

for (const [file, fields] of Object.entries(patches)) {
  const path = join(CACHE_DIR, file);
  const data = JSON.parse(readFileSync(path, 'utf8'));
  Object.assign(data, fields);
  writeFileSync(path, JSON.stringify(data, null, 2));
  console.log(`patched ${file}`);
}