// Every planted bug, all off by default. A requirement can have more than one.
// The list lives in gates/ because it decides what the tests must catch.
// app/planted-bugs.ts holds the switch that turns one on.
interface PlantedBug {
  id: string;
  requirement: string;
  description: string;
}

export const PLANTED_BUGS = [
  {
    id: 'REQ-1-income-and-amount-swapped',
    requirement: 'REQ-1',
    description: 'The screen looks right, but income and amount are saved swapped.',
  },
] as const satisfies readonly PlantedBug[];

export type PlantedBugId = (typeof PLANTED_BUGS)[number]['id'];
