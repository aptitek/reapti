import type { Meta, StoryObj } from '@storybook/react-vite';
import { css } from 'styled-system/css';
import { HStack } from 'styled-system/jsx';
import { WaveGauge } from '~/components/atoms/wave-gauge.tsx';
import { AVATAR_SHAPES } from '~/theme/avatar-state.ts';
import type { WaveGaugeProps } from '~/theme/gauge-math.ts';

const TONES: readonly NonNullable<WaveGaugeProps['tone']>[] = [
  'primary',
  'secondary',
  'tertiary',
  'info',
  'warning',
  'error',
];

const meta = {
  title: 'Atoms/WaveGauge',
  component: WaveGauge,
  parameters: { layout: 'centered' },
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 100, step: 1 } },
    shape: { control: 'select', options: [...AVATAR_SHAPES] },
    tone: { control: 'select', options: [...TONES] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg', 'xl'] },
  },
  args: {
    value: 64,
    label: 'CPU',
    icon: 'memory',
    shape: 'pentagon',
    tone: 'primary',
    size: 'lg',
    badgeText: '68°C',
  },
} satisfies Meta<typeof WaveGauge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DefaultCpuLock: Story = {};

export const ThermalAlertMorph: Story = {
  args: {
    value: 92,
    label: 'GPU',
    icon: 'developer_board',
    morphOnLoad: true,
    tone: 'error',
    size: 'lg',
    badgeText: '94°C',
    badgeAlert: true,
  },
};

export const CaelestiaLockStrip: Story = {
  render: () => (
    <HStack gap="4">
      <WaveGauge
        value={64}
        label="CPU"
        icon="memory"
        shape="pentagon"
        tone="primary"
        size="lg"
        badgeText="68°C"
        testId="lock-cpu"
      />
      <WaveGauge
        value={48}
        label="RAM"
        icon="memory_alt"
        shape="slanted"
        tone="tertiary"
        size="lg"
        testId="lock-ram"
      />
      <WaveGauge
        value={82}
        label="Disk"
        icon="hard_drive"
        shape="gem"
        tone="secondary"
        size="lg"
        testId="lock-disk"
      />
    </HStack>
  ),
};

export const ExpressiveShapes: Story = {
  render: () => (
    <HStack
      className={css({
        flexWrap: 'wrap',
        alignItems: 'flex-end',
        gap: '4',
      })}
    >
      <WaveGauge value={35} shape="4-sided-cookie" tone="info" label="Idle" />
      <WaveGauge
        value={58}
        shape="7-sided-cookie"
        tone="primary"
        label="Load"
      />
      <WaveGauge value={74} shape="flower" tone="tertiary" label="Shader" />
      <WaveGauge value={89} shape="soft-burst" tone="error" label="Peak" />
    </HStack>
  ),
};
