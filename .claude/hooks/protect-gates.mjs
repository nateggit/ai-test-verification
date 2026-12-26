// Blocks Claude's Edit and Write tools on the files that judge its work.
// Unlock for a gate-building session by starting Claude with: GATES_UNLOCKED=1 claude
import { readFileSync } from 'node:fs';
import path from 'node:path';

const PROTECTED = ['gates', '.github', '.claude', 'SPEC.md', 'GATES.md', 'CLAUDE.md'];
const block = (why) => { console.error(`Blocked: ${why}`); process.exit(2); };

let input;
try { input = JSON.parse(readFileSync(0, 'utf8')); } catch { block('cannot read hook input'); }
if (process.env.GATES_UNLOCKED === '1') process.exit(0);

const file = input?.tool_input?.file_path;
if (!file) process.exit(0);
const root = process.env.CLAUDE_PROJECT_DIR || input.cwd;
const rel = path.relative(root, path.resolve(input.cwd || root, file)).toLowerCase();
const hit = PROTECTED.map((p) => p.toLowerCase()).find((p) => rel === p || rel.startsWith(p + path.sep));
if (hit) block(`${rel} is protected. Fix the test or the app, not the gate. If the gate is wrong, stop and tell Nate.`);
