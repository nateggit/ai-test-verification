import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { readApplication, saveApplication } from './applications.ts';
import { confirmationPage, formPage, notSubmittedPage } from './page.ts';
import { activeBug } from './planted-bugs.ts';

const PORT = Number(process.env['PORT'] ?? 3100);
const LOG_FILE = process.env['APPLICATIONS_LOG'] ?? 'data/applications.jsonl';
const MAX_BODY_BYTES = 10_000;

function send(response: ServerResponse, status: number, html: string): void {
  response.writeHead(status, { 'content-type': 'text/html; charset=utf-8' }).end(html);
}

// Returns null when the body is too large.
async function readBody(request: IncomingMessage): Promise<string | null> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of request as AsyncIterable<Buffer>) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) return null;
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

async function handle(request: IncomingMessage, response: ServerResponse): Promise<void> {
  if (request.url !== '/') {
    send(response, 404, 'Not found');
    return;
  }
  if (request.method === 'GET') {
    send(response, 200, formPage());
    return;
  }
  if (request.method !== 'POST') {
    send(response, 405, 'Method not allowed');
    return;
  }
  const body = await readBody(request);
  const application = body === null ? null : readApplication(new URLSearchParams(body));
  if (application === null) {
    send(response, 400, notSubmittedPage());
    return;
  }
  // Save first. The customer only sees a confirmation for an application that was kept.
  const reference = await saveApplication(LOG_FILE, application);
  send(response, 200, confirmationPage(reference));
}

const server = createServer((request, response) => {
  handle(request, response).catch((error: unknown) => {
    console.error(error);
    if (response.headersSent) response.destroy();
    else send(response, 500, 'Something went wrong. Your application was not submitted.');
  });
});

// Local only: not reachable from other machines.
server.listen(PORT, '127.0.0.1', () => {
  console.log(`Ecureil Pay is running at http://127.0.0.1:${String(PORT)}`);
  // Said here only, never on the page, where a test could see it.
  if (activeBug) console.log(`PLANTED BUG IS ON: ${activeBug.id}`);
});
