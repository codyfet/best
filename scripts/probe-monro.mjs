const UA = 'RatingYearInReview/1.0 (personal project; contact: codyfet@mail.ru) node/22';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function ruExtract(title, len = 900) {
  const url = new URL('https://ru.wikipedia.org/w/api.php');
  url.searchParams.set('action', 'query');
  url.searchParams.set('titles', title);
  url.searchParams.set('prop', 'extracts');
  url.searchParams.set('explaintext', '1');
  url.searchParams.set('format', 'json');
  url.searchParams.set('formatversion', '2');
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) return `(HTTP ${res.status})`;
  const data = await res.json();
  const page = data.query?.pages?.[0];
  if (!page || page.missing !== undefined) return '(нет статьи)';
  return `[${page.title}] ` + (page.extract || '').replace(/\s+/g, ' ').slice(0, len);
}

for (const t of [
  'Монро, Майка',
  'Собиратель душ (фильм, 2024)',
  'Собиратель душ (фильм, 1999)',
  'Собиратель душ (телесериал)',
]) {
  console.log('\n' + (await ruExtract(t)));
  await sleep(1000);
}