import React from 'react';
import type { Preview } from '@storybook/react-vite';
import { ThemeProvider } from '@mui/material/styles';
import * as maplibregl from 'maplibre-gl';
// @ts-expect-error - Vite worker query
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';

import { getTheme } from '../src/tokens/theme.js';

maplibregl.setWorkerUrl(workerUrl as string);

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
  decorators: [
    (Story, context) => {
      const mode = context.globals['theme'] === 'light' ? 'light' : 'dark';
      return (
        <ThemeProvider theme={getTheme(mode)}>
          <Story />
        </ThemeProvider>
      );
    },
  ],
};

export default preview;
