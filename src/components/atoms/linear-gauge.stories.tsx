import type { Meta, StoryObj } from '@storybook/react-vite';
import { css } from 'styled-system/css';
import { VStack } from 'styled-system/jsx';
import { LinearGauge } from '~/components/atoms/linear-gauge.tsx';

const meta = {
  title: 'Atoms/LinearGauge',
  component: LinearGauge,
  parameters: { layout: 'centered' },
  args: {
    value: 64,
    label: 'CPU Thermal',
    valueText: '64°C',
    tone: 'primary',
    size: 'md',
  },
} satisfies Meta<typeof LinearGauge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DefaultLinear: Story = {};

export const WavyLinear: Story = {
  args: {
    value: 76,
    label: 'Stream Buffer',
    wavy: true,
    tone: 'tertiary',
    size: 'lg',
  },
};

export const LinearStack: Story = {
  render: () => (
    <VStack
      className={css({
        alignItems: 'stretch',
        gap: '4',
        minInlineSize: 'sm',
      })}
    >
      <LinearGauge
        value={42}
        label="CPU Package"
        valueText="42°C"
        tone="primary"
        testId="linear-cpu"
      />
      <LinearGauge
        value={78}
        label="GPU Hotspot"
        valueText="78°C"
        wavy
        tone="tertiary"
        testId="linear-gpu"
      />
      <LinearGauge
        value={94}
        label="Thermal Limit"
        valueText="94°C"
        tone="error"
        testId="linear-alert"
      />
    </VStack>
  ),
};
