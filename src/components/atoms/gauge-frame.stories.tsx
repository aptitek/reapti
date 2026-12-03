import type { Meta, StoryObj } from '@storybook/react-vite';
import { Box } from 'styled-system/jsx';
import { GaugeFrame } from '~/components/atoms/gauge-frame.tsx';

const meta = {
  title: 'Atoms/GaugeFrame',
  component: GaugeFrame,
  parameters: { layout: 'centered' },
  args: {
    rootClass: 'linear_gauge',
    ariaLabel: 'CPU Usage',
    min: 0,
    max: 100,
    value: 65,
    valueText: '65%',
    tone: 'primary',
    size: 'md',
    animated: true,
    testId: 'gauge-frame-demo',
    children: <Box>65%</Box>,
  },
} satisfies Meta<typeof GaugeFrame>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DefaultMeterFrame: Story = {};
