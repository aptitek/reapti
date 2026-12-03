import type { Meta, StoryObj } from '@storybook/react-vite';
import { css } from 'styled-system/css';
import { HStack } from 'styled-system/jsx';
import { TankGauge } from '~/components/atoms/tank-gauge.tsx';

const meta = {
  title: 'Atoms/TankGauge',
  component: TankGauge,
  parameters: { layout: 'centered' },
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 100, step: 1 } },
    orientation: {
      control: 'inline-radio',
      options: ['vertical', 'horizontal'],
    },
    tone: {
      control: 'select',
      options: ['primary', 'secondary', 'tertiary', 'info', 'warning', 'error'],
    },
  },
  args: {
    value: 76,
    label: 'Battery',
    subtitle: 'Charging',
    icon: 'battery_full',
    activeIcon: 'bolt',
    active: true,
    tone: 'secondary',
    size: 'md',
  },
} satisfies Meta<typeof TankGauge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const BatteryTankCharging: Story = {};

export const HorizontalTank: Story = {
  args: {
    value: 62,
    label: 'VRAM',
    subtitle: '4.9 / 8 GB',
    icon: 'memory',
    active: false,
    orientation: 'horizontal',
    tone: 'primary',
  },
};

export const TankComparison: Story = {
  render: () => (
    <HStack
      className={css({
        flexWrap: 'wrap',
        alignItems: 'flex-end',
        gap: '4',
      })}
    >
      <TankGauge
        value={24}
        label="Battery"
        subtitle="1h 12m"
        icon="battery_2_bar"
        tone="warning"
        testId="tank-low"
      />
      <TankGauge
        value={78}
        label="Battery"
        subtitle="Charging"
        icon="battery_full"
        activeIcon="bolt"
        active
        tone="secondary"
        testId="tank-charging"
      />
    </HStack>
  ),
};
