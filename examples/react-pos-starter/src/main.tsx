import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import ticketjs from '@saefy/ticketjs';
import { App } from './App';
import './app.css';

// Default: http://127.0.0.1:9100, the Bridge on this computer.
// `npm run mock-bridge` prints to the terminal instead: see README.md.
const bridgeUrl = import.meta.env.VITE_BRIDGE_URL as string | undefined;
if (bridgeUrl) ticketjs.configure({ bridgeUrl });

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <App />
  </StrictMode>
);
