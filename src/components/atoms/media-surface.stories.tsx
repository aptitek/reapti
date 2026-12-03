import type { Meta, StoryObj } from '@storybook/react-vite';
import { css } from 'styled-system/css';
import { Box } from 'styled-system/jsx';
import { MediaSurface } from '~/components/atoms/media-surface.tsx';

const stageCls = css({ inlineSize: 'xs', blockSize: 'xs' });

const meta = {
  title: 'Atoms/MediaSurface',
  component: MediaSurface,
  parameters: { layout: 'centered' },
  decorators: [
    (Story) => (
      <Box className={stageCls}>
        <Story />
      </Box>
    ),
  ],
  args: {
    mode: 'initials',
    initials: 'AL',
    shape: 'circle',
  },
} satisfies Meta<typeof MediaSurface>;

export default meta;
type Story = StoryObj<typeof meta>;

export const InitialsBadge: Story = {};

export const LoadingState: Story = {
  args: {
    mode: 'loading',
    shape: '7-sided-cookie',
  },
};

export const IconFallback: Story = {
  args: {
    mode: 'icon',
    icon: 'landscape',
    shape: undefined,
  },
};
