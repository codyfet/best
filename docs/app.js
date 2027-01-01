const CATEGORY_TITLES = {
  movie: 'Фильмы',
  series: 'Сериалы',
  game: 'Игры',
  'book-fiction': 'Художественные книги',
  'book-nonfiction': 'Нонфикшн',
};

const CATEGORY_ORDER = ['movie', 'series', 'game', 'book-fiction', 'book-nonfiction'];
const BASE_TYPES = ['movie', 'series', 'game'];

const STAR_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.5L12 17.3l-5.9 3.2 1.3-6.5L2.5 9.4l6.6-.8z"/></svg>';

function seasonLabel(item) {
  if (!item.seasons) return '';
  return /\d\s*[-–,]\s*\d/.test(item.seasons) ? ` (сезоны ${item.seasons})` : ` (сезон ${item.seasons})`;
}

let allYears = [];
let currentYear = null;
let currentType = null;

const yearNav = document.getElementById('year-nav');
const yearBar = yearNav.parentElement;
const yearPrev = document.getElementById('year-prev');
const yearNext = document.getElementById('year-next');
const content = document.getElementById('content');

function updateYearArrows() {
  const max = yearNav.scrollWidth - yearNav.clientWidth;
  yearPrev.disabled = yearNav.scrollLeft <= 1;
  yearNext.disabled = yearNav.scrollLeft >= max - 1;
  yearBar.classList.toggle('no-scroll', max <= 1);
}

yearPrev.addEventListener('click', () => yearNav.scrollBy({ left: -260, behavior: 'smooth' }));
yearNext.addEventListener('click', () => yearNav.scrollBy({ left: 260, behavior: 'smooth' }));
yearNav.addEventListener('scroll', updateYearArrows);
window.addEventListener('resize', updateYearArrows);

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function clean(v) {
  return v && v !== 'N/A' ? v : null;
}

function renderYearNav() {
  yearNav.textContent = '';
  for (const y of allYears) {
    const btn = el('button', 'yearbtn', String(y.year));
    btn.setAttribute('aria-pressed', String(y.year === currentYear));
    btn.addEventListener('click', () => {
      currentYear = y.year;
      renderYearNav();
      renderYear();
      history.replaceState(null, '', `#${currentYear}/${currentType}`);
    });
    yearNav.appendChild(btn);
  }
  updateYearArrows();
}

function itemCard(item, index) {
  const rank = index + 1;
  const isGame = item.type === 'game';
  const card = el('article', `rank-card rank-${rank}`);

  card.appendChild(el('span', 'rank-num', String(rank)));

  if (item.poster) {
    const img = el('img', 'poster');
    img.src = item.poster;
    img.alt = item.ruTitle || item.title;
    img.loading = 'lazy';
    card.appendChild(img);
  } else {
    card.appendChild(el('div', 'poster poster-empty', isGame ? '🎮' : '🎬'));
  }

  const info = el('div', 'rank-info');
  info.appendChild(el('h3', null, `${item.ruTitle || item.title}${seasonLabel(item)}`));

  const origBits = [];
  if (item.ruTitle && item.title !== item.ruTitle) origBits.push(item.title);
  if (clean(item.year)) origBits.push(String(item.year));
  if (!isGame && clean(item.runtime)) origBits.push(item.runtime);
  if (origBits.length) info.appendChild(el('p', 'orig', origBits.join(' · ')));

  const tags = [];
  if (clean(item.genre)) tags.push(item.genre);
  if (!isGame && clean(item.director)) tags.push(`Реж.: ${item.director}`);
  if (isGame && clean(item.developer)) tags.push(item.developer);
  if (tags.length) {
    const meta = el('div', 'rank-meta');
    for (const t of tags) meta.appendChild(el('span', 'tag', t));
    info.appendChild(meta);
  }

  const plot = item.ruPlot || item.plot;
  if (clean(plot)) info.appendChild(el('p', 'desc', plot));

  card.appendChild(info);

  if (!isGame && clean(item.imdbRating)) {
    const score = el('span', 'score');
    score.innerHTML = STAR_SVG;
    score.appendChild(document.createTextNode(item.imdbRating));
    card.appendChild(score);
  } else if (isGame && item.completed) {
    card.appendChild(el('span', 'badge-completed', '✓ Пройдено'));
  }

  return card;
}

function openModal(item, index) {
  closeModal();
  const rank = index + 1;
  const isGame = item.type === 'game';

  const overlay = el('div', 'modal-overlay');
  const modal = el('div', 'modal');
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');

  const closeBtn = el('button', 'modal-close', '✕');
  closeBtn.setAttribute('aria-label', 'Закрыть');
  closeBtn.addEventListener('click', closeModal);
  modal.appendChild(closeBtn);

  const grid = el('div', 'modal-grid');

  if (item.poster) {
    const img = el('img', 'poster');
    img.src = item.poster;
    img.alt = item.ruTitle || item.title;
    grid.appendChild(img);
  } else {
    grid.appendChild(el('div', 'poster poster-empty', isGame ? '🎮' : '🎬'));
  }

  const body = el('div');
  body.appendChild(el('p', 'place', `Место ${rank} · ${CATEGORY_TITLES[item.type] || item.type}`));
  body.appendChild(el('h3', null, `${item.ruTitle || item.title}${seasonLabel(item)}`));
  if (item.ruTitle && item.title !== item.ruTitle) {
    body.appendChild(el('p', 'orig', item.title));
  }

  const dl = el('dl');
  const addRow = (label, value) => {
    if (!clean(value)) return;
    dl.appendChild(el('dt', null, label));
    dl.appendChild(el('dd', null, value));
  };
  const yearBits = [clean(item.year), isGame ? null : clean(item.runtime)].filter(Boolean).join(' · ');
  addRow('Год', yearBits);
  addRow('Жанры', clean(item.genre));
  if (isGame) {
    addRow('Разработчик', clean(item.developer));
  } else {
    addRow('Режиссёр', clean(item.director));
    addRow('В ролях', clean(item.actors));
  }
  if (dl.childElementCount) body.appendChild(dl);

  const plot = item.ruPlot || item.plot;
  if (clean(plot)) body.appendChild(el('p', 'desc', plot));

  if (!isGame && clean(item.imdbRating)) {
    const scoreBig = el('p', 'score-big');
    scoreBig.innerHTML = STAR_SVG;
    scoreBig.appendChild(document.createTextNode(item.imdbRating));
    scoreBig.appendChild(el('small', null, '· IMDb'));
    body.appendChild(scoreBig);
  } else if (isGame && item.completed) {
    body.appendChild(el('span', 'badge-completed', '✓ Пройдено полностью'));
  }

  grid.appendChild(body);
  modal.appendChild(grid);
  overlay.appendChild(modal);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });
  document.addEventListener('keydown', onModalKeydown);
  document.body.appendChild(overlay);
  document.body.style.overflow = 'hidden';
  closeBtn.focus();
}

function onModalKeydown(e) {
  if (e.key === 'Escape') closeModal();
}

function closeModal() {
  const overlay = document.querySelector('.modal-overlay');
  if (overlay) overlay.remove();
  document.removeEventListener('keydown', onModalKeydown);
  document.body.style.overflow = '';
}

function renderYear() {
  const yearData = allYears.find((y) => y.year === currentYear);
  content.textContent = '';

  if (!yearData) {
    content.appendChild(el('p', 'loading', 'Нет данных за этот год.'));
    return;
  }

  const byType = new Map();
  for (const item of yearData.items) {
    if (!byType.has(item.type)) byType.set(item.type, []);
    byType.get(item.type).push(item);
  }

  const noteTypes = Object.keys(yearData.notes ?? {});
  const types = [...new Set([...BASE_TYPES, ...byType.keys(), ...noteTypes])].sort(
    (a, b) => CATEGORY_ORDER.indexOf(a) - CATEGORY_ORDER.indexOf(b)
  );

  if (!types.includes(currentType)) currentType = types[0];
  if (!currentType) return;

  const nav = el('div', 'tabs');
  nav.setAttribute('role', 'group');
  nav.setAttribute('aria-label', 'Категории');
  for (const type of types) {
    const btn = el('button', 'tab', CATEGORY_TITLES[type] || type);
    btn.setAttribute('aria-pressed', String(type === currentType));
    btn.addEventListener('click', () => {
      if (type === currentType) return;
      currentType = type;
      history.replaceState(null, '', `#${currentYear}/${currentType}`);
      renderYear();
    });
    nav.appendChild(btn);
  }
  content.appendChild(nav);

  const items = byType.get(currentType) ?? [];
  if (items.length) {
    const list = el('div', 'ranklist');
    items.forEach((item, i) => {
      const card = itemCard(item, i);
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-haspopup', 'dialog');
      card.addEventListener('click', () => openModal(item, i));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openModal(item, i);
        }
      });
      list.appendChild(card);
    });
    content.appendChild(list);
  } else {
    content.appendChild(el('p', 'note', yearData.notes?.[currentType] ?? 'Данные будут добавлены позже'));
  }
}

async function init() {
  try {
    const res = await fetch(`data.json?t=${Date.now()}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    allYears = await res.json();

    const hashParts = location.hash.replace(/^#/, '').split('/');
    const hashYear = parseInt(hashParts[0], 10);
    currentYear = allYears.some((y) => y.year === hashYear)
      ? hashYear
      : allYears[0]?.year;
    if (hashParts[1]) currentType = hashParts[1];

    renderYearNav();
    renderYear();
  } catch (err) {
    content.textContent = '';
    content.appendChild(el('p', 'loading', `Не удалось загрузить данные: ${err.message}`));
  }
}

init();

const HERO_IMAGES = [
  'hero/13.jpg',
  'hero/01.jpg',
  'hero/03.webp',
  'hero/04.webp',
  'hero/06.jpg',
  'hero/11.jpg',
  'hero/12.jpg',
  'hero/14.jpg',
  'hero/15.jpg',
  'hero/16.png',
];

function initHeroSlideshow() {
  const hero = document.querySelector('.hero');
  if (!hero || HERO_IMAGES.length < 2) return;
  const layerA = el('div', 'hero-layer');
  const layerB = el('div', 'hero-layer');
  hero.prepend(layerA);
  hero.prepend(layerB);
  let imageIdx = 0;
  let loaded = 0;
  let started = false;

  const start = () => {
    if (started) return;
    started = true;
    layerA.style.backgroundImage = `url('${HERO_IMAGES[0]}')`;
    layerA.classList.add('visible');
    setInterval(() => {
      imageIdx += 1;
      const from = layerA.classList.contains('visible') ? layerA : layerB;
      const to = from === layerA ? layerB : layerA;
      to.style.backgroundImage = `url('${HERO_IMAGES[imageIdx % HERO_IMAGES.length]}')`;
      to.classList.add('visible');
      from.classList.remove('visible');
    }, 4000);
  };

  for (const src of HERO_IMAGES) {
    const img = new Image();
    img.onload = img.onerror = () => {
      loaded += 1;
      if (loaded === HERO_IMAGES.length) start();
    };
    img.src = src;
  }
}

initHeroSlideshow();