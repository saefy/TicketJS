import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import ticketjs from '@saefy/ticketjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/App';

const printer = { id: 'caja-1', name: 'Caja 1', transport: 'usb', status: 'ready', default: true } as const;
const job = { jobId: 'job_1', printer: 'caja-1', createdAt: '', updatedAt: '', completedAt: null, warnings: [] };
const queued = { jobId: 'job_1', status: 'queued', warnings: [], job: { jobId: 'job_1', status: 'queued' }, render: null } as const;

beforeEach(() => {
  vi.spyOn(ticketjs, 'printers').mockResolvedValue([printer]);
  vi.spyOn(ticketjs, 'print').mockResolvedValue({ ...queued, warnings: [] });
  vi.spyOn(ticketjs, 'job').mockResolvedValue({ ...job, status: 'completed' });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

async function sell() {
  render(<App />);
  await screen.findByRole('option', { name: 'Caja 1' });
  fireEvent.click(screen.getByRole('button', { name: /Americano/ }));
  fireEvent.click(screen.getByRole('button', { name: /Americano/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Charge and print' }));
}

describe('App', () => {
  it('prints the sale on the default printer and starts a new one', async () => {
    await sell();
    await screen.findByText('Receipt sent to the printer.');

    expect(ticketjs.print).toHaveBeenCalledTimes(1);
    expect(vi.mocked(ticketjs.print).mock.calls[0][0]).toMatchObject({ printer: 'caja-1' });
    expect(vi.mocked(ticketjs.print).mock.calls[0][0].html).toContain('2 x Americano');
    expect(screen.getByText('Choose a product.')).toBeTruthy();
  });

  it('keeps the sale, and does not print again, when the job fails', async () => {
    vi.mocked(ticketjs.job).mockResolvedValue({
      ...job,
      status: 'failed',
      error: { code: 'BRIDGE_PRINTER_UNAVAILABLE', message: 'printer unavailable' }
    });
    await sell();
    await screen.findByText('The printer is off, unplugged or unreachable.');

    expect(ticketjs.print).toHaveBeenCalledTimes(1);
    expect(screen.getByText('2 x Americano')).toBeTruthy();
  });

  it('explains a Bridge that does not answer and tries again', async () => {
    vi.mocked(ticketjs.printers).mockRejectedValueOnce(Object.assign(new Error('unreachable'), { code: 'BRIDGE_UNREACHABLE' }));
    render(<App />);
    expect((await screen.findByRole('alert')).textContent).toContain('does not answer');

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    await screen.findByRole('option', { name: 'Caja 1' });
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
