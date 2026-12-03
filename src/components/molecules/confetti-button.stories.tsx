import type { Meta, StoryObj } from '@storybook/react-vite';
import { ConfettiButton } from '~/components/molecules/confetti-button.tsx';

const meta = {
  title: 'Molecules/ConfettiButton',
  component: ConfettiButton,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['elevated', 'filled', 'tonal', 'outlined', 'text'],
    },
    size: {
      control: 'select',
      options: ['extra-small', 'small', 'medium', 'large', 'extra-large'],
    },
  },
  args: {
    variant: 'filled',
    size: 'medium',
    disabled: false,
    locale: 'en',
    options: {
      particleCount: 60,
      spread: 70,
    },
  },
} satisfies Meta<typeof ConfettiButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DefaultFilled: Story = {};

export const TonalWithIcon: Story = {
  args: {
    variant: 'tonal',
    size: 'large',
    icon: 'celebration',
  },
};

export const OutlinedStarBurst: Story = {
  args: {
    variant: 'outlined',
    options: {
      particleCount: 70,
      spread: 110,
      shapes: ['star', 'circle'],
      scalar: 1.3,
    },
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
  },
};

export const FrenchLocale: Story = {
  args: {
    variant: 'elevated',
    locale: 'fr',
  },
};
