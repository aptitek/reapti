import type { Meta, StoryObj } from '@storybook/react-vite';
import { Box } from 'styled-system/jsx';
import { LoadingSkeleton } from '~/components/atoms/loading-skeleton.tsx';

const meta = {
  title: 'Atoms/LoadingSkeleton',
  component: LoadingSkeleton,
  parameters: { layout: 'padded' },
  decorators: [
    (Story) => (
      <Box role="list">
        <Story />
      </Box>
    ),
  ],
  args: {
    variant: 'card',
    elevation: 2,
  },
} satisfies Meta<typeof LoadingSkeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Card: Story = {};

export const Timeline: Story = {
  args: {
    variant: 'timeline',
    elevation: 1,
  },
};

export const Schedule: Story = {
  args: {
    variant: 'schedule',
    elevation: 2,
  },
};

export const Map: Story = {
  args: {
    variant: 'map',
    elevation: 3,
  },
};
