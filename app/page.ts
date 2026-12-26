// The one page of the loan application. The server sends it in three states.
const layout = (content: string): string => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Ecureil Pay: loan application</title>
  <style>
    body { font: 1rem/1.5 system-ui, sans-serif; max-width: 26rem; margin: 3rem auto; padding: 0 1rem; color: #222; }
    label { display: block; margin-top: 1rem; font-weight: 600; }
    input { width: 100%; box-sizing: border-box; padding: 0.5rem; font: inherit; }
    button { margin-top: 1.5rem; padding: 0.6rem 1.2rem; font: inherit; color: #fff; background: #8a3b12; border: 0; border-radius: 4px; }
  </style>
</head>
<body>
  <h1>Ecureil Pay loan application</h1>
  ${content}
</body>
</html>`;

const form = `<form method="post" action="/">
    <label for="name">Full name</label>
    <input id="name" name="name" data-testid="name" autocomplete="off">
    <label for="income">Yearly income (USD)</label>
    <input id="income" name="income" data-testid="income" type="number" step="any">
    <label for="amount">Loan amount (USD)</label>
    <input id="amount" name="amount" data-testid="amount" type="number" step="any">
    <button type="submit">Submit application</button>
  </form>`;

export const formPage = (): string => layout(form);

export const confirmationPage = (reference: string): string =>
  layout(`<div role="status" data-testid="confirmation">
    <h2>Application received</h2>
    <p>Your reference number is <strong data-testid="reference">${reference}</strong>.</p>
  </div>`);

export const notSubmittedPage = (): string =>
  layout(`<p role="alert" data-testid="error">Your application was not submitted. Fill in every field and try again.</p>
  ${form}`);
