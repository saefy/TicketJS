# React POS starter

A small point of sale in React and TypeScript that prints receipts on a thermal printer **without the print dialog**, through the [TicketJS](https://ticketjs.com) Bridge.

It shows how to:

- list the printers of the local Bridge and pick one;
- build a ticket as HTML (table, total, QR code and paper cut), escaping user text;
- print and wait until the job completes or fails, without ever printing a ticket twice;
- explain errors to the cashier (Bridge not running, printer off, no license).

## Try it without a printer

```bash
npm install
npm run mock-bridge
```

In another terminal:

```bash
VITE_BRIDGE_URL=http://127.0.0.1:9109 npm run dev
```

Open <http://127.0.0.1:5173>. Each ticket's HTML appears in the first terminal.

## Print for real

1. [Install the Bridge](https://ticketjs.com/docs/en/bridge) on the computer next to the printer and run `thermalik-bridge install`.
2. In its admin page add your printer, allow the origin `http://127.0.0.1:5173` and activate it with an API key from [ticketjs.com](https://ticketjs.com) (free trial).
3. `npm run dev`, open <http://127.0.0.1:5173> and allow local network access if the browser asks.

Use Chrome, Edge or Firefox: Safari blocks HTTPS pages from calling the Bridge. The printer must speak ESC/POS.

## Files

| File | What it does |
|---|---|
| `src/receipt.ts` | Sale to ticket HTML |
| `src/usePrinter.ts` | React hook around `@saefy/ticketjs` |
| `src/App.tsx` | The point of sale |
| `mock/bridge.mjs` | Pretend Bridge for development |

`npm test` runs the tests and `npm run build` the type check and production build.

Docs: [SDK](https://ticketjs.com/docs/en/sdk) · [supported HTML](https://ticketjs.com/docs/en/sdk#sdk-html) · [troubleshooting](https://ticketjs.com/docs/en/guides#troubleshooting)

## License

MIT, for this example. The Bridge is a separate, commercial program.
