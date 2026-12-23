import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { verifyIntro } from './intro.js';

const { pull_request: pr } = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });
// Checkout on pull_request uses GitHub's synthetic merge commit. Its first parent is the target branch.
const base = git('show', 'HEAD^1:README.md');
const head = git('show', 'HEAD:README.md');
const files = git('diff', '--name-only', '-z', 'HEAD^1', 'HEAD').split('\0').filter(Boolean);
verifyIntro(base, head, pr.user.login, pr.title, files);
