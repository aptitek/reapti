import type { Meta, StoryObj } from '@storybook/react-vite';
import { HStack } from 'styled-system/jsx';
import { ArcGauge } from '~/components/atoms/arc-gauge.tsx';

const meta = {
  title: 'Atoms/ArcGauge',
  component: ArcGauge,
  parameters: { layout: 'centered' },
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 100, step: 1 } },
    tone: {
      control: 'select',
      options: ['primary', 'secondary', 'tertiary', 'info', 'warning', 'error'],
    },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg', 'xl'] },
  },
  args: {
    value: 72,
    label: 'Memory',
    subtitle: 'Used',
    tone: 'tertiary',
    size: 'lg',
  },
} satisfies Meta<typeof ArcGauge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DefaultMemoryArc: Story = {};

export const WavyExpressiveArc: Story = {
  args: {
    value: 68,
    label: 'CPU',
    subtitle: 'Active',
    startAngle: -90,
    sweepAngle: 360,
    wavy: true,
    tone: 'primary',
    size: 'lg',
  },
};

export const DashboardArcRow: Story = {
  render: () => (
    <HStack gap="6">
      <ArcGauge
        value={72}
        label="Memory"
        subtitle="Used"
        tone="tertiary"
        size="lg"
        testId="arc-memory"
      />
      <ArcGauge
        value={54}
        label="Storage"
        subtitle="NVMe"
        icon="hard_drive"
        tone="secondary"
        size="lg"
        testId="arc-storage"
      />
      <ArcGauge
        value={68}
        label="Wavy"
        subtitle="Live"
        startAngle={-90}
        sweepAngle={360}
        wavy
        tone="primary"
        size="lg"
        testId="arc-wavy"
      />
    </HStack>
  ),
};
