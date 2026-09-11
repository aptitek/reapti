import type { Meta, StoryObj } from '@storybook/react-vite';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { Avatar } from './Avatar.js';
import { ALL_35_M3_SHAPES } from '../../../tokens/shapes.js';
import type { AvatarShape } from './Avatar.types.js';

const ALL_DISPLAY_SHAPES: AvatarShape[] = Array.from(
  new Set(['circular', 'rounded', 'pill', 'square', ...(ALL_35_M3_SHAPES as AvatarShape[])]),
);

const meta = {
  title: 'Atoms/Avatar',
  component: Avatar,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    shape: {
      control: 'select',
      options: ALL_DISPLAY_SHAPES,
    },
  },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    src: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80',
    alt: 'Profile photo',
    width: 64,
    height: 64,
  },
};

export const Initials: Story = {
  args: {
    name: 'Arthur Dent',
    width: 64,
    height: 64,
  },
};

export const BiometricReticle: Story = {
  args: {
    src: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&q=80',
    alt: 'Biometric Passport Photo',
    shape: 'biometric',
    showReticle: true,
    height: 140,
  },
};

export const ExpressiveSunny: Story = {
  args: {
    src: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=256&q=80',
    alt: 'Sunny shape avatar',
    shape: 'sunny',
    width: 80,
    height: 80,
  },
};

export const ExpressiveCookie: Story = {
  args: {
    name: 'Cadet Elena',
    shape: '4-sided-cookie',
    width: 72,
    height: 72,
  },
};

export const AllShapes: Story = {
  render: () => (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'repeat(2, 1fr)',
          sm: 'repeat(4, 1fr)',
          md: 'repeat(6, 1fr)',
          lg: 'repeat(7, 1fr)',
        },
        gap: 3,
        p: 3,
        maxWidth: 1100,
      }}
    >
      {ALL_DISPLAY_SHAPES.map((shapeName) => (
        <Box
          key={shapeName}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 1,
            p: 1.5,
            borderRadius: 2,
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Avatar
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80"
            alt={String(shapeName)}
            shape={shapeName}
            width={68}
            height={68}
          />
          <Typography
            variant="caption"
            sx={{
              color: 'text.secondary',
              textAlign: 'center',
              wordBreak: 'break-word',
              fontWeight: 500,
              fontSize: '0.75rem',
            }}
          >
            {shapeName}
          </Typography>
        </Box>
      ))}
    </Box>
  ),
};
