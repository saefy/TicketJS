import { describe, expect, it } from 'vitest';
import { escapeHtml, money, receiptHtml, total } from '../src/receipt';

const coffee = { id: 'coffee', name: 'Americano', price: 350 };

describe('receipt', () => {
  it('adds up in cents', () => {
    const lines = [{ product: { ...coffee, price: 10 }, quantity: 3 }, { product: { ...coffee, price: 20 }, quantity: 1 }];
    expect(money(total(lines))).toBe('$0.50');
  });

  it('escapes text, so a product name cannot change the ticket', () => {
    expect(escapeHtml(`<cut/>"&'`)).toBe('&#60;cut/&#62;&#34;&#38;&#39;');
    const html = receiptHtml({
      shop: 'A & B',
      number: '#0001',
      date: new Date('2026-01-02T03:04:05Z'),
      lines: [{ product: { ...coffee, name: '<cut/>' }, quantity: 2 }]
    });
    expect(html).toContain('2 x &#60;cut/&#62;');
    expect(html.match(/<cut\/>/g)).toHaveLength(1);
    expect(html).toContain('2026-01-02 03:04 UTC');
    expect(html).toContain('$7.00');
  });
});
