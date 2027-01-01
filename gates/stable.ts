// Gate 1: every new or changed test gives the same result 100 times in a row, with retries off.
// The same result, not a pass: a test that always fails is stable.
import { execFileSync } from 'node:child_process';
import { describeResult } from './results-reporter.ts';
import { ROOT, runTests } from './run-tests.ts';

const RUNS = 100;
const TEST_FILE = /\.(spec|test)\.[cm]?[jt]sx?$/;

const git = (...args: string[]): string => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' });

// Compared with where this branch left main. Includes work that is not committed yet.
// If git cannot find origin/main this throws, so the gate fails instead of finding nothing to do.
function changedTestFiles(): string[] {
  const start = git('merge-base', 'origin/main', 'HEAD').trim();
  const changed = git('diff', '--name-only', '--diff-filter=d', '-z', start, '--', 'tests');
  const untracked = git('ls-files', '--others', '--exclude-standard', '-z', '--', 'tests');
  return `${changed}${untracked}`.split('\0').filter((file) => TEST_FILE.test(file));
}

const files = changedTestFiles();
if (files.length === 0) {
  console.log('Gate 1 (stable): PASS. No test file was added or changed, so nothing was run.');
  process.exit(0);
}

console.log(`Gate 1 (stable): running ${String(RUNS)} times, retries off:\n  ${files.join('\n  ')}`);
const { runs, errors, appStopped, appErrors } = await runTests({ files, repeat: RUNS });

const problems = [...errors];
if (appStopped) problems.push(`The app stopped during the run, so the results do not count.\n${appErrors}`);
if (runs.length === 0) problems.push('No test ran.');

for (const [id, repeats] of Map.groupBy(runs, (run) => run.id)) {
  const byResult = [...Map.groupBy(repeats, describeResult)];
  const summary = byResult.map(([result, group]) => `${String(group.length)} ${result}`).join(', ');
  console.log(`  ${id}\n    ${summary}`);
  if (repeats.length !== RUNS) problems.push(`Ran ${String(repeats.length)} times, not ${String(RUNS)}: ${id}`);
  // A skipped test has no result to compare.
  if (repeats.some(({ status }) => status === 'skipped' || status === 'interrupted')) {
    problems.push(`Did not run every time (${summary}): ${id}`);
  }
  // Playwright calls this a failure. A plain failing test is "unexpected" too, but that one is
  // allowed: it says honestly that it fails, and it is stable.
  if (repeats.some(({ status, outcome }) => status === 'passed' && outcome !== 'expected')) {
    problems.push(`Marked test.fail() but did not fail (${summary}): ${id}`);
  }
  if (byResult.length > 1) {
    const example = repeats.find((run) => run.error !== '')?.error ?? '';
    problems.push(`Mixed results (${summary}): ${id}\n${example}`);
  }
}

for (const problem of problems) console.log(`\n- ${problem}`);
console.log(`\nGate 1 (stable): ${problems.length === 0 ? 'PASS' : 'FAIL'}`);
process.exitCode = problems.length === 0 ? 0 : 1;
