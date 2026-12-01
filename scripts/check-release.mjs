import { execFileSync } from 'node:child_process';

const changes = execFileSync('git', ['status', '--porcelain=v1', '--untracked-files=normal'], {
    encoding: 'utf8',
});

if (changes) {
    console.error('Publishing requires a clean Git worktree. Commit or stash your changes before publishing.');
    process.exitCode = 1;
}
