import type { Meta, StoryObj } from '@storybook/react-vite';
import { Box } from 'styled-system/jsx';
import { Avatar } from '~/components/atoms/avatar.tsx';
import { AVATAR_SHAPES, type AvatarTone } from '~/theme/avatar-state.ts';

const PORTRAIT_SVG =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="%23268bd2"/><circle cx="40" cy="30" r="16" fill="%23fdf6e3"/><path d="M16 74c4-16 14-24 24-24s20 8 24 24" fill="%23fdf6e3"/></svg>';

const TONES: readonly AvatarTone[] = [
  'primary',
  'secondary',
  'tertiary',
  'surface',
  'info',
  'warning',
  'error',
];

const meta = {
  title: 'Atoms/Avatar',
  component: Avatar,
  parameters: { layout: 'centered' },
  argTypes: {
    shape: { control: 'select', options: [...AVATAR_SHAPES] },
    size: { control: 'inline-radio', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
    tone: { control: 'select', options: [...TONES] },
  },
  args: {
    name: 'Ada Lovelace',
    shape: 'circle',
    size: 'lg',
    tone: 'primary',
  },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DefaultInitials: Story = {};

export const ImageWithMD3Shape: Story = {
  args: {
    src: PORTRAIT_SVG,
    name: 'Marie Curie',
    shape: '7-sided-cookie',
    size: 'xl',
    ring: true,
  },
};

export const IconFallback: Story = {
  args: {
    name: undefined,
    icon: 'smart_toy',
    shape: '4-leaf-clover',
    size: 'lg',
    tone: 'tertiary',
  },
};

export const AllMD3Shapes: Story = {
  render: () => (
    <Box className="avatar_shapes_grid">
      {AVATAR_SHAPES.map((shape, idx) => (
        <Avatar
          key={shape}
          shape={shape}
          size="md"
          tone={TONES[idx % TONES.length]}
          initials={shape.slice(0, 2)}
          alt={shape}
          ariaLabel={shape}
          testId={`avatar-shape-${shape}`}
        />
      ))}
    </Box>
  ),
};
