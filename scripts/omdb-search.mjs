const KEY = '75d30c69';

async function search(title, type = 'movie') {
  const url = `https://www.omdbapi.com/?s=${encodeURIComponent(title)}&type=${type}&apikey=${KEY}`;
  const res = await fetch(url);
  const data = await res.json();
  console.log(`\n=== ${title} ===`);
  if (data.Error) {
    console.log(`  ERROR: ${data.Error}`);
    return;
  }
  if (!data.Search || data.Search.length === 0) {
    console.log('  (ничего не найдено)');
    return;
  }
  for (const r of data.Search.slice(0, 12)) {
    console.log(`  ${r.Year}  ${r.Title}  imdbID=${r.imdbID}`);
  }
}

const args = process.argv.slice(2);
const typeIdx = args.indexOf('--type');
let type = 'movie';
if (typeIdx !== -1) {
  type = args[typeIdx + 1];
  args.splice(typeIdx, 2);
}
for (const t of args) {
  await search(t, type);
}