const CATEGORY_TITLES = {
  movie: 'Фильмы',
  game: 'Игры',
  'book-fiction': 'Художественные книги',
  'book-nonfiction': 'Нонфикшн',
};

const CATEGORY_ORDER = ['movie', 'game', 'book-fiction', 'book-nonfiction'];

let allYears = [];
let currentYear = null;

const yearNav = document.getElementById('year-nav');
const content = document.getElementById('content');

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
      history.replaceState(null, '', `#${y.year}`);
    });
    yearNav.appendChild(btn);
  }
}

function movieCard(item) {
  const card = el('article', 'card');

  if (item.poster) {
    const img = el('img', 'card-poster');
    img.src = item.poster;
    img.alt = item.ruTitle || item.title;
    img.loading = 'lazy';
    card.appendChild(img);
  } else {
    card.appendChild(el('div', 'card-poster-empty', '🎬'));
  }

  const body = el('div', 'card-body');
  body.appendChild(el('h3', 'card-title', item.ruTitle || item.title));
  if (item.ruTitle && item.title !== item.ruTitle) {
    body.appendChild(el('div', 'card-title-orig', item.title));
  }

  const meta = [item.year, item.runtime].filter(Boolean).join(' · ');
  if (meta) body.appendChild(el('div', 'card-meta', meta));
  if (item.genre) body.appendChild(el('div', 'card-meta', item.genre));
  if (item.director && item.director !== 'N/A') {
    body.appendChild(el('div', 'card-meta', `Реж.: ${item.director}`));
  }
  if (item.plot && item.plot !== 'N/A') {
    body.appendChild(el('p', 'card-plot', item.plot));
  }

  if (item.imdbRating && item.imdbRating !== 'N/A') {
    const rating = el('div', 'card-rating');
    rating.appendChild(el('span', null, `★ ${item.imdbRating}`));
    if (item.imdbVotes && item.imdbVotes !== 'N/A') {
      rating.appendChild(el('span', 'votes', `IMDb · ${item.imdbVotes} голосов`));
    }
    body.appendChild(rating);
  }

  card.appendChild(body);
  return card;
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

  const types = [...byType.keys()].sort(
    (a, b) => CATEGORY_ORDER.indexOf(a) - CATEGORY_ORDER.indexOf(b)
  );

  for (const type of types) {
    const section = el('section', 'category');
    section.appendChild(el('h2', 'category-title', CATEGORY_TITLES[type] || type));
    const grid = el('div', 'grid');
    for (const item of byType.get(type)) {
      grid.appendChild(movieCard(item));
    }
    section.appendChild(grid);
    content.appendChild(section);
  }
}

async function init() {
  try {
    const res = await fetch('data.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    allYears = await res.json();

    const hashYear = parseInt(location.hash.slice(1), 10);
    currentYear = allYears.some((y) => y.year === hashYear)
      ? hashYear
      : allYears[0]?.year;

    renderYearNav();
    renderYear();
  } catch (err) {
    content.textContent = '';
    content.appendChild(el('p', 'loading', `Не удалось загрузить данные: ${err.message}`));
  }
}

init();