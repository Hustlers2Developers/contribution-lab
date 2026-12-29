import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { introductions, verifyIntro } from './intro.js';
import { verifyPractice, verifyPracticeText } from './practice-pr.js';

const { pull_request: pr } = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });
// Checkout on pull_request uses GitHub's synthetic merge commit. Its first parent is the target branch.
const base = git('show', 'HEAD^1:README.md');
const head = git('show', 'HEAD:README.md');
const files = git('diff', '--no-renames', '--name-only', '-z', 'HEAD^1', 'HEAD').split('\0').filter(Boolean);
verifyIntro(base, head, pr.user.login, pr.title, files);

const tasks = JSON.parse(git('show', 'HEAD^1:practice/tasks.json'));
const added = git('diff', '--no-renames', '--diff-filter=A', '--name-only', '-z', 'HEAD^1', 'HEAD')
  .split('\0')
  .filter(Boolean);
// Keep the old task/<slug> naming scheme only for PRs opened before this check landed.
const installed = git(
  'log',
  '-1',
  '--first-parent',
  '--diff-filter=A',
  '--format=%ct',
  'HEAD^1',
  '--',
  'scripts/practice-pr.js',
).trim();
const legacy = !installed || Date.parse(pr.created_at) < Number(installed) * 1000;
verifyPractice({ pr, tasks, files, added, legacy, repository: process.env.GITHUB_REPOSITORY });

// Use the trusted catalogue and the committed Git blob, never a working tree symlink.
const slug = pr.title.match(/\[task:([a-z0-9-]+)\]/i)?.[1].toLowerCase();
const task = tasks.find((item) => item.slug === slug);
if (task) {
  const login = pr.user.login;
  const content =
    slug === 'hello-lab' ? introductions(head).entries.get(login.toLowerCase()) : git('show', 'HEAD:' + files[0]);
  verifyPracticeText(task, login, content);
}
