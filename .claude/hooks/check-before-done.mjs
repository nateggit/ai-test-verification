// Runs when Claude tries to finish. Sends it back to work if the fast checks fail.
import { execSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

process.chdir(process.env.CLAUDE_PROJECT_DIR || '.');
const run = (cmd) => execSync(cmd, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const sendBack = (msg) => { console.error(msg); process.exit(2); };

// Already sent back once for this stop: let it finish, or it loops forever.
let input = {};
try { input = JSON.parse(readFileSync(0, 'utf8')); } catch { /* unreadable input: run the checks anyway */ }
if (input?.stop_hook_active === true) process.exit(0);

// Not a git repo yet, so there is nothing to compare.
if (!existsSync('.git')) process.exit(0);

let changed;
try { changed = run('git status --porcelain'); } catch { sendBack('git status failed, so nothing was checked.'); }
if (!changed.trim()) process.exit(0);

// Shell commands can get past the edit hook, so look at what actually changed.
if (process.env.GATES_UNLOCKED !== '1') {
  const touched = run('git status --porcelain -- gates .github .claude SPEC.md GATES.md CLAUDE.md').trim();
  if (touched) sendBack(`Protected files changed in a locked session. Stop and tell Nate:\n${touched}`);
}

if (!existsSync('package.json')) process.exit(0);
if (!JSON.parse(readFileSync('package.json', 'utf8')).scripts?.verify) sendBack('package.json has no "verify" script, so nothing was checked.');
try { run('npm run --silent verify'); } catch (e) { sendBack(`npm run verify failed:\n${(e.stdout || '') + (e.stderr || '')}`); }
