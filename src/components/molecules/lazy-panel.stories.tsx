import type { Meta, StoryObj } from '@storybook/react-vite';
import { Box } from 'styled-system/jsx';
import { LazyPanel } from '~/components/molecules/lazy-panel.tsx';

const meta = {
  title: 'Molecules/LazyPanel',
  component: LazyPanel,
  parameters: { layout: 'padded' },
  args: {
    variant: 'schedule',
    loading: true,
    children: <Box>{'Loaded content'}</Box>,
  },
} satisfies Meta<typeof LazyPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const LoadingSchedule: Story = {};

export const LoadedWithMore: Story = {
  args: {
    variant: 'schedule',
    loading: false,
    hasMore: true,
    onLoadMore: () => undefined,
  },
};
