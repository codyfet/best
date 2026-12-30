const CATEGORY_TITLES = {
  movie: 'Фильмы',
  series: 'Сериалы',
  game: 'Игры',
  'book-fiction': 'Художественные книги',
  'book-nonfiction': 'Нонфикшн',
};

const CATEGORY_ORDER = ['movie', 'series', 'game', 'book-fiction', 'book-nonfiction'];
const BASE_TYPES = ['movie', 'series', 'game'];

function seasonLabel(item) {
  if (!item.seasons) return null;
  return /\d\s*[-–,]\s*\d/.test(item.seasons) ? `Сезоны ${item.seasons}` : `Сезон ${item.seasons}`;
}

let allYears = [];
let currentYear = null;
let currentType = null;

const yearNav = document.getElementById('year-nav');
const yearNavRow = yearNav.parentElement;
const yearPrev = document.getElementById('year-prev');
const yearNext = document.getElementById('year-next');
const content = document.getElementById('content');

function updateYearArrows() {
  const max = yearNav.scrollWidth - yearNav.clientWidth;
  yearPrev.disabled = yearNav.scrollLeft <= 1;
  yearNext.disabled = yearNav.scrollLeft >= max - 1;
  yearNavRow.classList.toggle('no-scroll', max <= 1);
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

function renderYearNav() {
  yearNav.textContent = '';
  for (const y of allYears) {
    const btn = el('button', 'year-btn' + (y.year === currentYear ? ' active' : ''), String(y.year));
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
  const card = el('article', `card rank-${rank}`);

  card.appendChild(el('div', 'card-rank', String(rank)));

  if (item.poster) {
    const img = el('img', 'card-poster');
    img.src = item.poster;
    img.alt = item.ruTitle || item.title;
    img.loading = 'lazy';
    card.appendChild(img);
  } else {
    card.appendChild(el('div', 'card-poster-empty', isGame ? '🎮' : '🎬'));
  }

  const body = el('div', 'card-body');
  body.appendChild(el('h3', 'card-title', item.ruTitle || item.title));
  if (item.ruTitle && item.title !== item.ruTitle) {
    body.appendChild(el('div', 'card-title-orig', item.title));
  }

  const meta = [item.year, isGame ? null : item.runtime].filter((v) => v && v !== 'N/A').join(' · ');
  if (meta) body.appendChild(el('div', 'card-meta', meta));
  if (item.genre) body.appendChild(el('div', 'card-meta', item.genre));
  const seasonLine = seasonLabel(item);
  if (seasonLine) body.appendChild(el('div', 'card-meta', seasonLine));
  if (isGame) {
    if (item.developer) {
      body.appendChild(el('div', 'card-meta', `Разработчик: ${item.developer}`));
    }
  } else if (item.director && item.director !== 'N/A') {
    body.appendChild(el('div', 'card-meta', `Реж.: ${item.director}`));
  }
  const plot = item.ruPlot || item.plot;
  if (plot && plot !== 'N/A') {
    body.appendChild(el('p', 'card-plot', plot));
  }
  card.appendChild(body);

  if (isGame) {
    if (item.completed) {
      const rating = el('div', 'card-rating');
      rating.appendChild(el('span', 'badge-completed', '✓ Пройдено'));
      card.appendChild(rating);
    }
  } else if (item.imdbRating && item.imdbRating !== 'N/A') {
    const rating = el('div', 'card-rating');
    rating.appendChild(el('span', null, `★ ${item.imdbRating}`));
    card.appendChild(rating);
  }

  return card;
}

function openModal(item, index) {
  closeModal();
  const rank = index + 1;

  const overlay = el('div', 'modal-overlay');
  const modal = el('div', 'modal');

  const closeBtn = el('button', 'modal-close', '✕');
  closeBtn.setAttribute('aria-label', 'Закрыть');
  closeBtn.addEventListener('click', closeModal);
  modal.appendChild(closeBtn);

  const isGame = item.type === 'game';

  if (item.poster) {
    const img = el('img', 'modal-poster');
    img.src = item.poster;
    img.alt = item.ruTitle || item.title;
    modal.appendChild(img);
  } else {
    modal.appendChild(el('div', 'modal-poster modal-poster-empty', isGame ? '🎮' : '🎬'));
  }

  const body = el('div', 'modal-body');
  body.appendChild(el('div', `modal-rank rank-${rank}`, `Место ${rank}`));
  body.appendChild(el('h2', 'modal-title', item.ruTitle || item.title));
  if (item.ruTitle && item.title !== item.ruTitle) {
    body.appendChild(el('div', 'modal-orig', item.title));
  }

  const yearMeta = [item.year, isGame ? null : item.runtime].filter((v) => v && v !== 'N/A').join(' · ');
  if (yearMeta) body.appendChild(el('div', 'modal-meta', yearMeta));
  if (item.genre) body.appendChild(el('div', 'modal-meta', item.genre));
  const seasonLine = seasonLabel(item);
  if (seasonLine) body.appendChild(el('div', 'modal-meta', seasonLine));
  if (isGame) {
    if (item.developer) {
      body.appendChild(el('div', 'modal-meta', `Разработчик: ${item.developer}`));
    }
  } else {
    if (item.director && item.director !== 'N/A') {
      body.appendChild(el('div', 'modal-meta', `Режиссёр: ${item.director}`));
    }
    if (item.actors && item.actors !== 'N/A') {
      body.appendChild(el('div', 'modal-meta', `В ролях: ${item.actors}`));
    }
  }

  const plot = item.ruPlot || item.plot;
  if (plot && plot !== 'N/A') {
    body.appendChild(el('p', 'modal-plot', plot));
  }

  if (isGame) {
    if (item.completed) {
      const ratingRow = el('div', 'modal-rating');
      ratingRow.appendChild(el('span', 'badge-completed', '✓ Пройдено полностью'));
      body.appendChild(ratingRow);
    }
  } else if (item.imdbRating && item.imdbRating !== 'N/A') {
    body.appendChild(el('div', 'modal-rating', `★ ${item.imdbRating} · IMDb`));
  }

  modal.appendChild(body);
  overlay.appendChild(modal);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });
  document.addEventListener('keydown', onModalKeydown);
  document.body.appendChild(overlay);
  document.body.style.overflow = 'hidden';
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

  content.appendChild(el('h2', 'year-title', `Итоги ${yearData.year} года`));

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

  const nav = el('nav', 'category-nav');
  nav.setAttribute('aria-label', 'Категории');
  for (const type of types) {
    const btn = el(
      'button',
      'category-btn' + (type === currentType ? ' active' : ''),
      CATEGORY_TITLES[type] || type
    );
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
    const list = el('div', 'list');
    items.forEach((item, i) => {
      const card = itemCard(item, i);
      card.classList.add('card-clickable');
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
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
    content.appendChild(el('p', 'category-placeholder', yearData.notes?.[currentType] ?? 'Данные будут добавлены позже'));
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