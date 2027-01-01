// A Playwright reporter that writes what happened to a file, for the gates to judge.
import { writeFileSync } from 'node:fs';
import type { Reporter, TestCase, TestError, TestResult, TestStep } from '@playwright/test/reporter';

export interface TestRun {
  // File and full title. The same for every repeat of one test.
  id: string;
  title: string;
  tags: string[];
  // What the test did. On its own this is not enough: a test marked test.fail() that does not fail
  // still has the status "passed".
  status: TestResult['status'];
  // What the test said it would do. "failed" when it is marked test.fail().
  expectedStatus: TestCase['expectedStatus'];
  // Whether the two agree: "expected" or "unexpected". Also "skipped" or "flaky".
  outcome: ReturnType<TestCase['outcome']>;
  // True only when failed assertions are the whole reason the test failed.
  failedAssertion: boolean;
  error: string;
}

// The full result in words, for comparing and for printing.
export const describeResult = ({ status, expectedStatus, outcome }: TestRun): string =>
  expectedStatus === 'passed' || status === 'skipped' ? status : `${status} (marked to be ${expectedStatus}, ${outcome})`;

export interface Report {
  runs: TestRun[];
  // Problems outside any test, such as a test file that does not load.
  errors: string[];
}

// Playwright colors its messages for a terminal.
// eslint-disable-next-line no-control-regex
const plain = (error: TestError): string => (error.message ?? error.value ?? '').replace(/\u001b\[\d+m/g, '');

// Playwright also files a crash or a timeout inside an expect call under that call. A real failed
// assertion says which expect failed, and the page was still there to check.
const isAssertion = (message: string): boolean =>
  /^(Error: )?expect(\.\w+)?\(/m.test(message) && !/has been closed|page crashed/i.test(message);

const failedAssertions = (steps: TestStep[]): string[] =>
  steps.flatMap((step) => [
    ...(step.category === 'expect' && step.error && isAssertion(plain(step.error)) ? [plain(step.error)] : []),
    ...failedAssertions(step.steps),
  ]);

export default class ResultsReporter implements Reporter {
  private readonly report: Report = { runs: [], errors: [] };

  printsToStdio(): boolean {
    return true;
  }

  onError(error: TestError): void {
    this.report.errors.push(plain(error));
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    const assertions = failedAssertions(result.steps);
    const errors = result.errors.map(plain);
    this.report.runs.push({
      id: test.titlePath().filter(Boolean).join(' > '),
      title: test.title,
      tags: test.tags,
      status: result.status,
      expectedStatus: test.expectedStatus,
      outcome: test.outcome(),
      failedAssertion:
        result.status === 'failed' && errors.length > 0 && errors.every((error) => assertions.includes(error)),
      error: errors[0] ?? '',
    });
  }

  onEnd(): void {
    const file = process.env['GATE_RESULTS_FILE'];
    if (file === undefined) throw new Error('GATE_RESULTS_FILE is not set. Run this reporter through a gate.');
    writeFileSync(file, JSON.stringify(this.report));
  }
}
