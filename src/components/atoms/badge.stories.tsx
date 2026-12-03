import type { Meta, StoryObj } from '@storybook/react-vite';
import { Box } from 'styled-system/jsx';
import { Badge, type BadgeTone } from '~/components/atoms/badge.tsx';
import { AVATAR_SHAPES } from '~/theme/avatar-state.ts';

const TONES: readonly BadgeTone[] = [
  'primary',
  'secondary',
  'tertiary',
  'error',
  'warning',
  'info',
  'surface',
  'inverse',
];

const meta = {
  title: 'Atoms/Badge',
  component: Badge,
  parameters: { layout: 'centered' },
  argTypes: {
    shape: { control: 'select', options: [undefined, ...AVATAR_SHAPES] },
    size: {
      control: 'inline-radio',
      options: ['small', 'medium', 'large'],
    },
    tone: { control: 'select', options: [...TONES] },
  },
  args: {
    children: '+12',
    shape: 'circle',
    size: 'medium',
    tone: 'primary',
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DefaultShaped: Story = {};

export const NativeM3ePill: Story = {
  args: {
    shape: undefined,
    tone: 'error',
    size: 'medium',
    children: '99+',
  },
};

export const ExpressiveShapes: Story = {
  render: () => (
    <Box className="avatar_shapes_grid">
      {(
        [
          'circle',
          '7-sided-cookie',
          'flower',
          'sunny',
          '4-leaf-clover',
          'hexagon',
          'heart',
          'puffy',
        ] as const
      ).map((shape, idx) => (
        <Badge
          key={shape}
          shape={shape}
          size="large"
          tone={TONES[idx % TONES.length]}
          ring
          testId={`badge-shape-${shape}`}
        >
          {`+${String(idx + 3)}`}
        </Badge>
      ))}
    </Box>
  ),
};
