import { randomInt } from 'node:crypto';
import { appendFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { bugIsOn } from './planted-bugs.ts';

export interface Application {
  name: string;
  income: number;
  amount: number;
}

// Raise this whenever the saved fields change, so old applications can be recognized.
const SCHEMA_VERSION = 1;

// No 0, O, 1, I, L, or U: easy to misread or mishear.
const REFERENCE_CHARACTERS = '23456789ABCDEFGHJKMNPQRSTVWXYZ';

// Random, so nobody can guess another customer's reference by counting.
function newReference(): string {
  const pick = (): string => REFERENCE_CHARACTERS.charAt(randomInt(REFERENCE_CHARACTERS.length));
  return `EP-${Array.from({ length: 10 }, pick).join('')}`;
}

// Returns null when a field is missing or a number is unreadable.
// The full rules for "invalid" belong to REQ-2.
export function readApplication(fields: URLSearchParams): Application | null {
  const text = (field: string): string => (fields.get(field) ?? '').trim();
  const [name, income, amount] = [text('name'), text('income'), text('amount')];
  if (name === '' || income === '' || amount === '') return null;
  const application = { name, income: Number(income), amount: Number(amount) };
  if (!Number.isFinite(application.income) || !Number.isFinite(application.amount)) return null;
  return application;
}

// Adds one line to the log and returns the new reference number.
export async function saveApplication(logFile: string, application: Application): Promise<string> {
  const reference = newReference();
  const saved = bugIsOn('REQ-1-income-and-amount-swapped')
    ? { ...application, income: application.amount, amount: application.income }
    : application;
  const event = {
    event: 'application_submitted',
    schemaVersion: SCHEMA_VERSION,
    at: new Date().toISOString(),
    reference,
    application: saved,
  };
  await mkdir(path.dirname(logFile), { recursive: true });
  await appendFile(logFile, `${JSON.stringify(event)}\n`);
  return reference;
}
