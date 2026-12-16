import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
  plugins: [react()],
  server: { fs:{allow:['.', '../cms/tamil-dictionary.json']}, proxy: { '/api': 'http://localhost:5001', '/uploads': 'http://localhost:5001' } },
});
