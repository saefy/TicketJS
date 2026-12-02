import { useState } from 'react';
import { type Line, money, type Product, receiptHtml, total } from './receipt';
import { explain, usePrinter } from './usePrinter';

const PRODUCTS: Product[] = [
  { id: 'coffee', name: 'Americano', price: 350 },
  { id: 'latte', name: 'Latte', price: 450 },
  { id: 'bread', name: 'Banana bread', price: 300 },
  { id: 'juice', name: 'Orange juice', price: 400 }
];

type Status = { type: 'idle' | 'printing' | 'done' | 'error'; text: string };
const IDLE: Status = { type: 'idle', text: '' };

export function App() {
  const [lines, setLines] = useState<Line[]>([]);
  const [status, setStatus] = useState<Status>(IDLE);
  const [number, setNumber] = useState(1);
  const { printers, printer, setPrinter, connect, print, error } = usePrinter();

  function add(product: Product) {
    setStatus(IDLE);
    setLines((current) =>
      current.some((line) => line.product.id === product.id)
        ? current.map((line) => (line.product.id === product.id ? { ...line, quantity: line.quantity + 1 } : line))
        : [...current, { product, quantity: 1 }]
    );
  }

  async function checkout() {
    setStatus({ type: 'printing', text: 'Printing…' });
    try {
      const warnings = await print(
        receiptHtml({ shop: 'My Coffee Shop', number: `#${String(number).padStart(4, '0')}`, date: new Date(), lines })
      );
      setStatus({ type: 'done', text: ['Receipt sent to the printer.', ...warnings].join(' ') });
      setLines([]);
      setNumber(number + 1);
    } catch (cause) {
      // The sale stays on screen, so the cashier can decide what to do.
      setStatus({ type: 'error', text: explain(cause) });
    }
  }

  const printing = status.type === 'printing';

  return (
    <main>
      <header>
        <h1>My Coffee Shop</h1>
        <label>
          Printer{' '}
          <select value={printer} onChange={(event) => setPrinter(event.target.value)} disabled={printers.length === 0}>
            {printers.length === 0 ? <option value="">None</option> : null}
            {printers.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
      </header>

      {error ? (
        <p role="alert" className="error">
          {error} <button onClick={() => void connect()}>Try again</button>
        </p>
      ) : null}

      <div className="columns">
        <section aria-label="Products" className="products">
          {PRODUCTS.map((product) => (
            <button key={product.id} onClick={() => add(product)} disabled={printing}>
              <b>{product.name}</b>
              <span>{money(product.price)}</span>
            </button>
          ))}
        </section>

        <section aria-label="Sale" className="sale">
          <h2>Sale</h2>
          {lines.length === 0 ? <p>Choose a product.</p> : null}
          <ul>
            {lines.map(({ product, quantity }) => (
              <li key={product.id}>
                <span>
                  {quantity} x {product.name}
                </span>
                <span>{money(product.price * quantity)}</span>
              </li>
            ))}
          </ul>
          <p className="total">
            <b>Total</b> <b>{money(total(lines))}</b>
          </p>
          <button className="primary" onClick={() => void checkout()} disabled={lines.length === 0 || printer === '' || printing}>
            Charge and print
          </button>
          <p role="status" className={status.type}>
            {status.text}
          </p>
        </section>
      </div>
    </main>
  );
}
