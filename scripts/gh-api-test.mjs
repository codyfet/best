import { execFileSync } from 'node:child_process';

function getGithubCredentials() {
  const input = 'protocol=https\nhost=github.com\n\n';
  const out = execFileSync('git', ['credential', 'fill'], {
    input,
    encoding: 'utf8',
  });
  const creds = {};
  for (const line of out.trim().split('\n')) {
    const idx = line.indexOf('=');
    if (idx > 0) creds[line.slice(0, idx)] = line.slice(idx + 1);
  }
  return creds;
}

const creds = getGithubCredentials();
console.log('username:', creds.username ? `${creds.username} (длина пароля: ${creds.password?.length})` : 'нет');

const auth = Buffer.from(`${creds.username}:${creds.password}`).toString('base64');
const res = await fetch('https://api.github.com/user', {
  headers: { Authorization: `Basic ${auth}`, 'User-Agent': 'rating-deploy' },
});
console.log('GET /user →', res.status);
if (res.ok) {
  const u = await res.json();
  console.log('login:', u.login);
}