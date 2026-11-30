import './index.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

export const Splash = () => (
  <main className="flex min-h-screen items-center justify-center">
    <h1 className="text-3xl font-bold">Hamlet</h1>
  </main>
);

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <Splash />
    </StrictMode>
  );
}
