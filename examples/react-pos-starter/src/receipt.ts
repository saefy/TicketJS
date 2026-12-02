export type Product = { id: string; name: string; price: number };
export type Line = { product: Product; quantity: number };

export type Receipt = { shop: string; number: string; date: Date; lines: Line[] };

/** Ticket HTML is a string: escape every value people can type. */
export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);
}

/** Prices are integers in cents, so totals never lose a cent. */
export function money(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export function total(lines: Line[]): number {
  return lines.reduce((sum, { product, quantity }) => sum + product.price * quantity, 0);
}

/** HTML the Bridge turns into ESC/POS. Supported tags: https://ticketjs.com/docs/en/sdk#sdk-html */
export function receiptHtml({ shop, number, date, lines }: Receipt): string {
  const rows = lines
    .map(
      ({ product, quantity }) =>
        `<tr><td>${quantity} x ${escapeHtml(product.name)}</td><td align="right">${money(product.price * quantity)}</td></tr>`
    )
    .join('');

  return [
    `<h2 align="center">${escapeHtml(shop)}</h2>`,
    `<p align="center">Receipt ${escapeHtml(number)}</p>`,
    `<p align="center">${date.toISOString().slice(0, 16).replace('T', ' ')} UTC</p>`,
    '<hr>',
    `<table>${rows}</table>`,
    '<hr>',
    `<table><tr><th>TOTAL</th><th align="right">${money(total(lines))}</th></tr></table>`,
    `<center><qr size="5">${escapeHtml(number)}</qr></center>`,
    '<p align="center">Thank you!</p>',
    '<cut/>'
  ].join('');
}
