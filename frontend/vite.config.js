import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const backend = env.BACKEND_URL || 'http://localhost:5000';
  const proxy = { '/api': backend, '/uploads': backend };
  return {
    plugins: [react()],
    server: { port: 5173, open: false, proxy },
    preview: { port: 4173, proxy },
  };
});
