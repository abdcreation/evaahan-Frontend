import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development the browser talks to Vite, and Vite forwards /api to the NestJS server, so no CORS setup is needed.
const API = process.env.API_TARGET ?? 'http://localhost:3000';
const proxy = { '/api': { target: API, changeOrigin: true } };

export default defineConfig({
  plugins: [react()],
  server: { host: 'localhost', port: 5173, proxy, allowedHosts: ['.loca.lt'] },
  preview: { port: 4173, proxy, allowedHosts: ['.loca.lt'] },
});
