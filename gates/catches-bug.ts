// Gate 2: each test passes on the good app and catches a planted bug for its requirement,
// and every planted bug is caught. Caught means a failed assertion, not a crash or a timeout.
import { PLANTED_BUGS } from './planted-bugs.ts';
import { describeResult, type TestRun } from './results-reporter.ts';
import { type Outcome, runTests } from './run-tests.ts';

const problems: string[] = [];
const report = (problem: string): void => {
  problems.push(problem);
  console.log(`  FAIL: ${problem}`);
};

function finish(): never {
  console.log(`\nGate 2 (catches the bug): ${problems.length === 0 ? 'PASS' : 'FAIL'}`);
  process.exit(problems.length === 0 ? 0 : 1);
}

// What went wrong with a run as a whole, apart from the tests in it.
function checkRun({ errors, appStopped, appErrors }: Outcome): boolean {
  errors.forEach(report);
  if (appStopped) report(`the app crashed.\n${appErrors}`);
  else if (appErrors !== '') report(`the app hit an error.\n${appErrors}`);
  return errors.length === 0 && !appStopped && appErrors === '';
}

function checkAllPass({ runs, exitCode }: Outcome, why: string): void {
  if (runs.length === 0) report('no test ran.');
  for (const run of runs) {
    if (run.status === 'passed' && run.outcome === 'expected') console.log(`  passed: ${run.id}`);
    else report(`${why} (${describeResult(run)}): ${run.id}\n${run.error}`);
  }
  // A second opinion, in case Playwright saw a problem that the results above do not show.
  if (exitCode !== 0) report(`Playwright exited with ${String(exitCode)}, not 0.`);
}

// The requirement a test belongs to, or null when its tag and title do not agree on one.
function requirementOf({ id, title, tags }: TestRun): string | null {
  const tagged = [...new Set(tags.filter((tag) => /^@REQ-\d+$/.test(tag)))].map((tag) => tag.slice(1));
  const titled = /^(REQ-\d+): /.exec(title)?.[1];
  if (tagged.length === 0) report(`no requirement tag like @REQ-1: ${id}`);
  if (titled === undefined) report(`the title does not start like "REQ-1: ": ${id}`);
  if (tagged.length === 0 || titled === undefined) return null;
  if (tagged.length === 1 && tagged[0] === titled) return titled;
  report(`the tag says ${tagged.join(' and ')}, the title says ${titled}: ${id}`);
  return null;
}

console.log('Good app: every test must pass.');
const good = await runTests({});
checkRun(good);
checkAllPass(good, 'did not pass on the good app');

console.log('\nTags and titles: each test must name one requirement, the same in both.');
const requirements = new Map(good.runs.map((run) => [run.id, requirementOf(run)]));
for (const [id, requirement] of requirements) {
  if (requirement === null) continue;
  console.log(`  ${requirement}: ${id}`);
  if (!PLANTED_BUGS.some((bug) => bug.requirement === requirement)) report(`${requirement} has no planted bug: ${id}`);
}

if (problems.length > 0) {
  console.log('\nStopped before the planted bugs. Fix the problems above first.');
  finish();
}

const testsThatCaught = new Set<string>();
for (const bug of PLANTED_BUGS) {
  console.log(`\nPlanted bug ${bug.id}: ${bug.description}`);
  const outcome = await runTests({ bug: bug.id });
  // A crash is not a catch, so nothing in this run counts.
  const counts = checkRun(outcome);
  let caught = false;
  for (const run of outcome.runs.filter(({ id }) => requirements.get(id) === bug.requirement)) {
    // A test marked test.fail() says its own failure is fine, so that failure is not a catch.
    if (counts && run.failedAssertion && run.expectedStatus === 'passed') {
      caught = true;
      testsThatCaught.add(run.id);
      console.log(`  caught: ${run.id}\n${run.error}`);
    } else {
      const plainFailure = run.status === 'failed' && run.expectedStatus === 'passed';
      const reason = plainFailure ? 'failed, but not cleanly on an assertion' : describeResult(run);
      console.log(`  not caught (${reason}): ${run.id}`);
    }
  }
  if (!caught) report(`no test caught ${bug.id}`);
}

console.log('\nEach test must catch at least one planted bug.');
for (const id of requirements.keys()) {
  if (testsThatCaught.has(id)) console.log(`  yes: ${id}`);
  else report(`caught nothing: ${id}`);
}

// The app is good again, but the test runner is told a bug is on. Only a test that looks will care.
const [decoy] = PLANTED_BUGS;
console.log('\nDecoy: the app is good, but PLANTED_BUG is set where tests could read it. Every test must pass.');
const decoyRun = await runTests({ decoy: decoy.id });
checkRun(decoyRun);
checkAllPass(decoyRun, 'reads PLANTED_BUG, or is flaky');

finish();
