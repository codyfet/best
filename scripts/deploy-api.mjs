import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const REPO = 'codyfet/best';
const BRANCH = 'main';

function getGithubCredentials() {
  const input = 'protocol=https\nhost=github.com\n\n';
  const out = execFileSync('git', ['credential', 'fill'], { input, encoding: 'utf8' });
  const creds = {};
  for (const line of out.trim().split('\n')) {
    const idx = line.indexOf('=');
    if (idx > 0) creds[line.slice(0, idx)] = line.slice(idx + 1);
  }
  return creds;
}

const creds = getGithubCredentials();
const auth = Buffer.from(`${creds.username}:${creds.password}`).toString('base64');

async function api(path, method = 'GET', body) {
  const res = await fetch(`https://api.github.com${path}`, {
    method,
    headers: {
      Authorization: `Basic ${auth}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'rating-deploy',
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = text; }
  if (!res.ok) {
    const msg = data?.message || text;
    throw new Error(`API ${method} ${path} → ${res.status}: ${msg}`);
  }
  return data;
}

function listFiles(dir, base = dir) {
  const files = [];
  for (const entry of readdirSync(dir)) {
    if (entry === '.git' || entry === '.gigacode' || entry === '.deploy_key' || entry === 'node_modules') continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      files.push(...listFiles(full, base));
    } else {
      files.push(relative(base, full));
    }
  }
  return files;
}

const EXCLUDED = [
  'scripts/gh-api-test.mjs',
  'scripts/deploy-api.mjs',
  'scripts/omdb-key.mjs',
];
const files = listFiles(ROOT).filter((f) => !EXCLUDED.includes(f));
console.log(`Файлов к загрузке: ${files.length}`);

// 1.blobs
const tree = [];
for (const file of files) {
  const content = readFileSync(join(ROOT, file));
  const blob = await api(`/repos/${REPO}/git/blobs`, 'POST', {
    content: content.toString('base64'),
    encoding: 'base64',
  });
  tree.push({ path: file, mode: '100644', type: 'blob', sha: blob.sha });
  console.log(`  blob ${file} → ${blob.sha.slice(0, 8)}`);
}

// 2. base commit (родительский, если ветка уже существует)
let parents;
let baseTreeSha;
try {
  const ref = await api(`/repos/${REPO}/git/ref/heads/${BRANCH}`);
  const commit = await api(`/repos/${REPO}/git/commits/${ref.object.sha}`);
  parents = [ref.object.sha];
  baseTreeSha = commit.tree.sha;
  console.log(`Ветка ${BRANCH} уже существует, родитель: ${commit.sha.slice(0, 8)}`);
} catch {
  console.log(`Ветки ${BRANCH} нет — создаю первую commit-у`);
}

// 3. tree
const newTree = await api(`/repos/${REPO}/git/trees`, 'POST', {
  tree,
  base_tree: baseTreeSha,
});

// 4. commit
const commit = await api(`/repos/${REPO}/git/commits`, 'POST', {
  message: 'Итоги года 2026: фильмы — сайт на GitHub Pages с кэшем OMDb',
  tree: newTree.sha,
  parents,
});
console.log(`commit → ${commit.sha.slice(0, 8)}`);

// 5. ref
try {
  await api(`/repos/${REPO}/git/refs/heads/${BRANCH}`, 'POST', {
    sha: commit.sha,
    branch: BRANCH,
  });
  console.log(`Ветка ${BRANCH} создана`);
} catch (err) {
  if (String(err).includes('Reference already exists')) {
    await api(`/repos/${REPO}/git/refs/heads/${BRANCH}`, 'PATCH', { sha: commit.sha });
    console.log(`Ветка ${BRANCH} обновлена`);
  } else throw err;
}

console.log(`Готово: https://github.com/${REPO}`);