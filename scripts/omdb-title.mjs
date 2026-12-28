const KEY = '75d30c69';

for (const title of process.argv.slice(2)) {
  const res = await fetch(`https://www.omdbapi.com/?t=${encodeURIComponent(title)}&plot=short&apikey=${KEY}`);
  const d = await res.json();
  console.log(`--- t="${title}" ---`);
  if (d.Error) { console.log(`  ERROR: ${d.Error}`); continue; }
  console.log(`  ${d.Title} (${d.Year})  ${d.Genre}  imdbID=${d.imdbID}  IMDb=${d.imdbRating}`);
  console.log(`  Director: ${d.Director} | Poster: ${d.Poster}`);
}