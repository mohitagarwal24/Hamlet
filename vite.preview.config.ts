// Local browser preview of the client with a mock API: `npm run preview:local`.
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  root: here('./src/client'),
  plugins: [react(), tailwind()],
  resolve: {
    alias: [
      { find: '@devvit/web/client', replacement: here('./src/client/dev/devvitStub.ts') },
      { find: /^\.\/httpApi$/, replacement: here('./src/client/dev/mockApi.ts') },
    ],
  },
  server: { port: 5173, strictPort: true },
});
