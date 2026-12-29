const UA = 'RatingYearInReview/1.0 (personal project; contact: codyfet@mail.ru) node/22';

async function getJson(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

const e = await getJson('https://ru.wikipedia.org/w/api.php?action=query&titles=' + encodeURIComponent('Тихое место') + '&prop=extracts&explaintext=1&format=json&formatversion=2');
const ex = Object.values(e.query.pages)[0].extract;
const lines = ex.split('\n');
lines.forEach((l, i) => {
  const t = l.trim();
  if (t && t.length <= 45 && !t.endsWith('.') && !t.endsWith(',')) console.log(i + ': [' + t + ']');
});