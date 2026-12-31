import { PLANTED_BUGS, type PlantedBugId } from '../gates/planted-bugs.ts';

// Off unless PLANTED_BUG names a bug from the list.
const requested = process.env['PLANTED_BUG'] ?? '';

export const activeBug = PLANTED_BUGS.find((bug) => bug.id === requested);

// A typo must not quietly run the good app.
if (requested !== '' && activeBug === undefined) {
  throw new Error(`PLANTED_BUG names an unknown bug: ${requested}`);
}

export const bugIsOn = (id: PlantedBugId): boolean => activeBug?.id === id;
