import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import dts from 'vite-plugin-dts';

const isStorybook =
  process.argv.some((arg) => arg.includes('storybook')) || Boolean(process.env['STORYBOOK']);

export default defineConfig({
  plugins: [
    react(),
    !isStorybook &&
      dts({
        tsconfigPath: './tsconfig.app.json',
      }),
  ].filter(Boolean),
  build: {
    lib: {
      entry: path.resolve(import.meta.dirname, 'src/index.ts'),
      name: 'ReApti',
      formats: ['es'],
      fileName: 'index',
    },
    rollupOptions: {
      external: [
        'react',
        'react-dom',
        'react/jsx-runtime',
        '@emotion/react',
        '@emotion/styled',
        '@mui/material',
        '@mui/material/styles',
        '@mui/icons-material',
        '@mui/x-date-pickers',
      ],
      output: {
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
        },
      },
    },
  },
});
