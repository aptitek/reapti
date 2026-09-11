import type { Meta, StoryObj } from '@storybook/react-vite';
import { Map } from './Map.js';

const meta = {
  title: 'Atoms/Map',
  component: Map,
  parameters: {
    layout: 'padded',
  },
  args: {
    width: '100%',
    height: 400,
    borderRadius: 16,
    coordinates: { lat: 48.7118, lon: 2.1698 },
    pinLabel: 'Plateau de Saclay',
  },
} satisfies Meta<typeof Map>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {},
};

export const LoadingState: Story = {
  args: {
    isLoading: true,
  },
};

export const WebGLFallback: Story = {
  args: {
    disableWebGL: true,
  },
};

export const LightMode: Story = {
  args: {
    themeMode: 'light',
  },
};
