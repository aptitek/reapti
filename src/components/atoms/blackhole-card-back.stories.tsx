import type { Meta, StoryObj } from '@storybook/react-vite';
import { cva } from 'styled-system/css';
import { Box } from 'styled-system/jsx';
import { BlackholeCardBack } from '~/components/atoms/blackhole-card-back.tsx';

const fullStageRecipe = cva({
  base: {
    inlineSize: 'var(--story-bh-full-w, 340px)',
    blockSize: 'var(--story-bh-full-h, 476px)',
  },
});

const mediumStageRecipe = cva({
  base: {
    inlineSize: 'var(--story-bh-med-w, 260px)',
    blockSize: 'var(--story-bh-med-h, 364px)',
  },
});

const nanoStageRecipe = cva({
  base: {
    inlineSize: 'var(--story-bh-nano-w, 90px)',
    blockSize: 'var(--story-bh-nano-h, 126px)',
  },
});

const brandBadgeRecipe = cva({
  base: {
    letterSpacing: 'widest',
    fontWeight: 'bold',
    color: 'primary',
    textTransform: 'uppercase',
  },
});

const meta = {
  title: 'Atoms/BlackholeCardBack',
  component: BlackholeCardBack,
  parameters: {
    layout: 'centered',
  },
  args: {
    size: 'full',
    finish: 'cosmic',
    disableAnimation: false,
    seed: 421337,
  },
} satisfies Meta<typeof BlackholeCardBack>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FullPlayingCardBack: Story = {
  decorators: [
    (Story) => (
      <Box className={fullStageRecipe()}>
        <Story />
      </Box>
    ),
  ],
  args: {
    children: <Box className={brandBadgeRecipe()}>{'REAPTI'}</Box>,
  },
};

export const MediumCardBack: Story = {
  decorators: [
    (Story) => (
      <Box className={mediumStageRecipe()}>
        <Story />
      </Box>
    ),
  ],
  args: {
    size: 'medium',
  },
};

export const NanoCardBack: Story = {
  decorators: [
    (Story) => (
      <Box className={nanoStageRecipe()}>
        <Story />
      </Box>
    ),
  ],
  args: {
    size: 'nano',
  },
};

export const StaticSnapshot: Story = {
  decorators: [
    (Story) => (
      <Box className={fullStageRecipe()}>
        <Story />
      </Box>
    ),
  ],
  args: {
    disableAnimation: true,
    children: <Box className={brandBadgeRecipe()}>{'REAPTI'}</Box>,
  },
};
