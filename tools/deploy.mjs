// Publishes the release build (dist/index.html and the background pictures) to the gh-pages branch, which GitHub
// Pages serves. usage: npm run deploy   (tests, builds release 1, then pushes; history of the branch is kept)
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BRANCH = 'gh-pages';
const root = fileURLToPath(new URL('..', import.meta.url));
const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();

const remote = git(root, 'remote', 'get-url', 'origin');
const name = git(root, 'config', 'user.name');
const email = git(root, 'config', 'user.email');
const exists = git(root, 'ls-remote', '--heads', 'origin', BRANCH) !== '';

const work = mkdtempSync(join(tmpdir(), 'widget-pages-'));
try {
  if (exists) git(root, 'clone', '--quiet', '--depth', '1', '--branch', BRANCH, remote, work);
  else {
    git(work, 'init', '--quiet', '--initial-branch', BRANCH);
    git(work, 'remote', 'add', 'origin', remote);
  }
  for (const file of ['index.html', 'bg.webp', 'bg-small.webp']) copyFileSync(join(root, 'dist', file), join(work, file));
  writeFileSync(join(work, '.nojekyll'), '');
  git(work, 'add', '--all');
  if (!git(work, 'status', '--porcelain')) {
    console.log('The published page is already up to date.');
  } else {
    git(work, '-c', `user.name=${name}`, '-c', `user.email=${email}`, 'commit', '--quiet', '-m', 'Publish page');
    git(work, 'push', '--quiet', 'origin', BRANCH);
    console.log(`Published to the ${BRANCH} branch.`);
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}
