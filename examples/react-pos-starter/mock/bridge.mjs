// A pretend TicketJS Bridge: shows each ticket's HTML in the terminal instead
// of printing it. For trying this example without a printer or a license.
import { createServer } from 'node:http';

const port = Number(process.env.PORT ?? 9109);
let jobs = 0;

createServer(async (request, response) => {
  // The real Bridge answers only the origins you allow in its admin page.
  response.setHeader('Access-Control-Allow-Origin', request.headers.origin ?? '*');
  response.setHeader('Access-Control-Allow-Headers', 'content-type');
  response.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  response.setHeader('Access-Control-Allow-Private-Network', 'true');
  response.setHeader('Content-Type', 'application/json');
  const send = (status, body) => response.writeHead(status).end(JSON.stringify(body));

  if (request.method === 'OPTIONS') return response.writeHead(204).end();
  const path = new URL(request.url, 'http://localhost').pathname;
  if (path === '/api/v1/health') return send(200, { success: true, status: 'ok', version: 'mock', protocol: '1' });
  if (path === '/api/v1/printers') {
    return send(200, {
      success: true,
      data: [{ id: 'mock', name: 'Mock printer (80 mm)', transport: 'network', status: 'ready', default: true, paperWidth: 80 }]
    });
  }
  if (path === '/api/v1/print' && request.method === 'POST') {
    let body = '';
    for await (const chunk of request) body += chunk;
    const { html, printer } = JSON.parse(body);
    jobs += 1;
    console.log(`\n--- job_${jobs} on ${printer} ---\n${html}`);
    return send(202, { success: true, jobId: `job_${jobs}`, status: 'queued', warnings: [] });
  }
  if (/^\/api\/v1\/jobs\/job_\d+$/.test(path)) {
    const now = new Date().toISOString();
    return send(200, {
      success: true,
      data: { jobId: path.split('/').pop(), status: 'completed', printer: 'mock', createdAt: now, updatedAt: now, completedAt: now, warnings: [] }
    });
  }
  return send(404, { success: false, error: { code: 'BRIDGE_NOT_FOUND', message: 'Not found' } });
}).listen(port, '127.0.0.1', () => console.log(`Mock Bridge on http://127.0.0.1:${port}`));
