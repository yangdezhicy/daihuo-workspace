import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // 单页应用，静态托管时用相对路径更省心
  base: './',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
  },
});
