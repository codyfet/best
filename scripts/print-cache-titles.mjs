import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const CACHE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'cache');
const ids = [
  'tt8359848', 'tt5657856', 'tt0490215', 'tt3774694', 'tt17677178', 'tt7524414',
  'tt2359024', 'tt15353964', 'tt2416822', 'tt15791034', 'tt10409590', 'tt4226388',
  'tt2106476', 'tt3194532', 'tt0030865', 'tt0099653', 'tt0091064', 'tt11286314',
];
for (const id of ids) {
  try {
    const d = JSON.parse(readFileSync(join(CACHE_DIR, `${id}.json`), 'utf8'));
    console.log(`${id} | ${d.Title} (${d.Year}) | ${d.Plot}`);
  } catch {
    console.log(`${id} | NO CACHE`);
  }
}