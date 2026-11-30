import './index.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Splash } from './splash/Splash';

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <Splash />
    </StrictMode>
  );
}
