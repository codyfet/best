const KEY = '75d30c69';

async function get(params) {
  const res = await fetch(`https://www.omdbapi.com/?${params}&apikey=${KEY}`);
  return res.json();
}

for (const id of process.argv.slice(2)) {
  const d = await get(`i=${id}&plot=short`);
  console.log(`--- ${id} ---`);
  if (d.Error) { console.log(`  ERROR: ${d.Error}`); continue; }
  console.log(`  Title: ${d.Title} (${d.Year})  ${d.Genre}`);
  console.log(`  Director: ${d.Director}`);
  console.log(`  IMDb: ${d.imdbRating} / Votes: ${d.imdbVotes}`);
  console.log(`  Plot: ${d.Plot}`);
}