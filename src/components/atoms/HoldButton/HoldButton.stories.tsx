import type { Meta, StoryObj } from '@storybook/react-vite';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TouchAppRoundedIcon from '@mui/icons-material/TouchAppRounded';
import { HoldButton } from './HoldButton.js';
import { ALL_35_M3_SHAPES } from '../../../tokens/shapes.js';

const ALL_BUTTON_SHAPES: string[] = Array.from(
  new Set(['rounded', 'pill', 'circle', 'square', ...ALL_35_M3_SHAPES]),
);

const meta = {
  title: 'Atoms/HoldButton',
  component: HoldButton,
  parameters: {
    layout: 'centered',
  },
  args: {
    onHoldComplete: () => {
      // Storybook action placeholder
    },
  },
  argTypes: {
    shape: {
      control: 'select',
      options: ALL_BUTTON_SHAPES,
    },
    color: {
      control: 'select',
      options: ['primary', 'secondary', 'error', 'warning', 'info', 'success'],
    },
  },
} satisfies Meta<typeof HoldButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: 'Hold to Confirm (1s)',
    variant: 'contained',
    color: 'primary',
    holdTime: 1000,
  },
};

export const DangerHold: Story = {
  args: {
    children: 'Hold to Delete (2s)',
    variant: 'contained',
    color: 'error',
    holdTime: 2000,
  },
};

export const PillShape: Story = {
  args: {
    children: 'Pill Hold Button',
    shape: 'pill',
    variant: 'contained',
    color: 'secondary',
  },
};

export const ExpressiveCookie: Story = {
  args: {
    shape: '4-sided-cookie',
    variant: 'contained',
    color: 'primary',
    children: <TouchAppRoundedIcon />,
  },
};

export const AllShapes: Story = {
  render: () => (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'repeat(2, 1fr)',
          sm: 'repeat(3, 1fr)',
          md: 'repeat(4, 1fr)',
          lg: 'repeat(6, 1fr)',
        },
        gap: 3,
        p: 3,
        maxWidth: 1100,
      }}
    >
      {ALL_BUTTON_SHAPES.map((shapeName) => {
        const isStandardRect = shapeName === 'rounded' || shapeName === 'pill';
        return (
          <Box
            key={shapeName}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 1.5,
              p: 2,
              minHeight: 120,
              borderRadius: 2,
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            <HoldButton
              shape={shapeName}
              variant="contained"
              color="primary"
              holdTime={1000}
              onHoldComplete={() => {}}
              aria-label={shapeName}
              sx={isStandardRect ? { px: 2, minHeight: 40 } : undefined}
            >
              {isStandardRect ? 'Hold' : <TouchAppRoundedIcon sx={{ fontSize: 22 }} />}
            </HoldButton>
            <Typography
              variant="caption"
              sx={{
                color: 'text.secondary',
                textAlign: 'center',
                fontWeight: 500,
                fontSize: '0.75rem',
              }}
            >
              {shapeName}
            </Typography>
          </Box>
        );
      })}
    </Box>
  ),
};
