import { useCallback, useEffect, useState } from 'react';
import ticketjs, { type Printer, type TicketJSError } from '@saefy/ticketjs';

/** What to tell the cashier for the errors that they can fix. */
const HELP: Record<string, string> = {
  BRIDGE_UNREACHABLE:
    'The TicketJS Bridge does not answer. Check that it is running, that this page is in its allowed origins and that the browser may reach the local network.',
  BRIDGE_PRINTER_NOT_FOUND: 'The Bridge does not know this printer.',
  BRIDGE_PRINTER_UNAVAILABLE: 'The printer is off, unplugged or unreachable.',
  BRIDGE_LICENSE_EXPIRED: 'The Bridge needs an active license.'
};

export function explain(error: unknown): string {
  const { code, message } = error as TicketJSError;
  return HELP[code] ?? message;
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Printers of the Bridge, and a print() that resolves when the job ends. */
export function usePrinter(pollMs = 500) {
  const [printers, setPrinters] = useState<Printer[]>([]);
  const [printer, setPrinter] = useState('');
  const [error, setError] = useState<string | null>(null);

  const connect = useCallback(async () => {
    try {
      const found = await ticketjs.printers();
      setPrinters(found);
      setPrinter((current) => current || (found.find((item) => item.default) ?? found[0])?.id || '');
      setError(found.length === 0 ? 'Add a printer in the Bridge: thermalik-bridge config' : null);
    } catch (cause) {
      setError(explain(cause));
    }
  }, []);

  useEffect(() => {
    void connect();
  }, [connect]);

  /**
   * The Bridge accepts the ticket first and prints it later, so ask for the
   * job until it ends. A failed job is not retried, by the Bridge or here:
   * retrying could print a ticket twice.
   */
  const print = useCallback(
    async (html: string): Promise<string[]> => {
      const { jobId, warnings } = await ticketjs.print({ html, printer });
      for (let attempt = 0; attempt < 40; attempt += 1) {
        const job = await ticketjs.job(jobId);
        if (job.status === 'completed') return warnings;
        if (job.status === 'failed' || job.status === 'cancelled') {
          throw job.error ?? new Error(`Print job ${job.status}.`);
        }
        await wait(pollMs);
      }
      throw new Error('The ticket is still waiting to print. Check the printer before printing again.');
    },
    [printer, pollMs]
  );

  return { printers, printer, setPrinter, connect, print, error };
}
