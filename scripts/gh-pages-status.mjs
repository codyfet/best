import { execFileSync } from 'node:child_process';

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

const res = await fetch('https://api.github.com/repos/codyfet/best/pages', {
  headers: { Authorization: `Basic ${auth}`, Accept: 'application/vnd.github+json', 'User-Agent': 'rating-deploy' },
});
console.log('status:', res.status);
const text = await res.text();
console.log(text.slice(0, 800));