import type { Meta, StoryObj } from '@storybook/react-vite';
import { LazySentinel } from '~/components/atoms/lazy-sentinel.tsx';

const meta = {
  title: 'Atoms/LazySentinel',
  component: LazySentinel,
  parameters: { layout: 'centered' },
  args: {
    onLoadMore: () => undefined,
  },
} satisfies Meta<typeof LazySentinel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const French: Story = {
  args: {
    locale: 'fr',
  },
};
