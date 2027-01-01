import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
export default defineConfig({base:'./',plugins:[react(),tailwind()],build:{outDir:'dist/renderer'},server:{host:'127.0.0.1',port:5173,strictPort:true,watch:{ignored:['**/release/**','**/docs/**','**/vendor/**','**/scripts/**','**/*.log']}},test:{environment:'jsdom',include:['tests/**/*.test.{ts,tsx}'],setupFiles:['tests/setup.ts']}});
