import type { Meta, StoryObj } from '@storybook/react-vite';
import { cva } from 'styled-system/css';
import { Box } from 'styled-system/jsx';
import { BlackHole } from '~/components/atoms/blackhole.tsx';

const stageRecipe = cva({
  base: {
    inlineSize: 'var(--story-bh-w, 360px)',
    blockSize: 'var(--story-bh-h, 360px)',
  },
});

const compactStageRecipe = cva({
  base: {
    inlineSize: 'var(--story-bh-compact-w, 160px)',
    blockSize: 'var(--story-bh-compact-h, 160px)',
  },
});

const badgeRecipe = cva({
  base: {
    letterSpacing: 'widest',
    fontWeight: 'bold',
    color: 'primary',
    textTransform: 'uppercase',
  },
});

const meta = {
  title: 'Atoms/BlackHole',
  component: BlackHole,
  parameters: {
    layout: 'centered',
  },
  args: {
    disableAnimation: false,
    seed: 421337,
  },
} satisfies Meta<typeof BlackHole>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  decorators: [
    (Story) => (
      <Box className={stageRecipe()}>
        <Story />
      </Box>
    ),
  ],
};

export const StaticSnapshot: Story = {
  decorators: [
    (Story) => (
      <Box className={stageRecipe()}>
        <Story />
      </Box>
    ),
  ],
  args: {
    disableAnimation: true,
  },
};

export const WithOverlayContent: Story = {
  decorators: [
    (Story) => (
      <Box className={stageRecipe()}>
        <Story />
      </Box>
    ),
  ],
  args: {
    children: <Box className={badgeRecipe()}>{'REAPTI'}</Box>,
  },
};

export const CompactContainer: Story = {
  decorators: [
    (Story) => (
      <Box className={compactStageRecipe()}>
        <Story />
      </Box>
    ),
  ],
};
