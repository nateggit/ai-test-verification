// Starts the app and the test runner as two separate processes, and returns every result.
// Only the app is told which bug is on. A test that could see the switch could fail on purpose.
import { type ChildProcess, spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import base from '../playwright.config.ts';
import type { PlantedBugId } from './planted-bugs.ts';
import type { Report } from './results-reporter.ts';

export const ROOT = path.resolve(import.meta.dirname, '..');
const PLAYWRIGHT = path.join(ROOT, 'node_modules/@playwright/test/cli.js');
const START_TIMEOUT_MS = 15_000;

interface Options {
  // Paths from the repo root. Leave out to run every test.
  files?: string[];
  repeat?: number;
  // Turned on in the app. The test runner is not told.
  bug?: PlantedBugId;
  // Shown to the test runner only. The app stays good.
  decoy?: PlantedBugId;
}

export interface Outcome extends Report {
  // Playwright's own verdict. 0 means it saw nothing wrong. Null means it was killed.
  exitCode: number | null;
  // Set when the app stopped before the tests were done.
  appStopped: boolean;
  // Anything the app wrote to stderr. The app only does that when a request breaks.
  appErrors: string;
}

function environment(changes: Record<string, string | undefined>): NodeJS.ProcessEnv {
  const env = { ...process.env };
  // Never inherited, even when the shell that started the gate has it set.
  delete env['PLANTED_BUG'];
  for (const [name, value] of Object.entries(changes)) if (value !== undefined) env[name] = value;
  return env;
}

// How to start the app comes from the normal config, so there is one place to change it.
function appSettings(): { command: string; url: string; env: Record<string, string> } {
  const server = Array.isArray(base.webServer) ? undefined : base.webServer;
  if (server?.url === undefined) throw new Error('playwright.config.ts must define one webServer with a url.');
  return { command: server.command, url: server.url, env: server.env ?? {} };
}

const answers = (url: string): Promise<boolean> => fetch(url).then((response) => response.ok, () => false);
const hasStopped = (app: ChildProcess): boolean => app.exitCode !== null || app.signalCode !== null;

export async function runTests({ files = [], repeat = 1, bug, decoy }: Options): Promise<Outcome> {
  const { command, url, env } = appSettings();
  // Otherwise the tests could run against some other copy of the app.
  if (await answers(url)) throw new Error(`Something is already running at ${url}. Stop it and try again.`);

  const [program = '', ...args] = command.split(' ');
  const app = spawn(program, args, {
    cwd: ROOT,
    // Node's own warnings are not app errors.
    env: environment({ ...env, PLANTED_BUG: bug, NODE_NO_WARNINGS: '1' }),
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const closed = once(app, 'close');
  let appErrors = '';
  app.stderr.on('data', (chunk: Buffer) => (appErrors += chunk.toString()));
  app.stdout.on('data', (chunk: Buffer) => process.stdout.write(chunk.toString().replace(/^(?=.)/gm, '  [app] ')));

  const folder = await mkdtemp(path.join(tmpdir(), 'gate-'));
  try {
    const deadline = Date.now() + START_TIMEOUT_MS;
    while (!(await answers(url))) {
      if (hasStopped(app) || Date.now() > deadline) throw new Error(`The app did not start.\n${appErrors}`);
      await sleep(100);
    }

    const resultsFile = path.join(folder, 'results.json');
    const runner = spawn(
      process.execPath,
      [
        PLAYWRIGHT,
        'test',
        // Playwright reads these as patterns, so escape them and match the whole path.
        ...files.map((file) => `^${RegExp.escape(path.join(ROOT, file))}$`),
        `--config=${path.join(ROOT, 'gates/playwright.config.ts')}`,
        `--reporter=${path.join(ROOT, 'gates/results-reporter.ts')}`,
        `--repeat-each=${String(repeat)}`,
        '--retries=0',
        '--workers=1',
      ],
      { cwd: ROOT, env: environment({ PLANTED_BUG: decoy, GATE_RESULTS_FILE: resultsFile }), stdio: 'inherit' },
    );
    const [exitCode] = (await once(runner, 'close')) as [number | null];

    const report = JSON.parse(await readFile(resultsFile, 'utf8')) as Report;
    return { ...report, exitCode, appStopped: hasStopped(app), appErrors };
  } finally {
    app.kill();
    await closed;
    await rm(folder, { recursive: true });
  }
}
