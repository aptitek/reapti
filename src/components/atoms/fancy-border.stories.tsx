import type { Meta, StoryObj } from '@storybook/react-vite';
import { M3eButton } from '@m3e/react/button';
import { Card } from '~/components/atoms/card.tsx';
import { FancyBorder } from '~/components/atoms/fancy-border.tsx';
import { HoldButton } from '~/components/atoms/hold-button.tsx';

const meta = {
  title: 'Atoms/FancyBorder',
  component: FancyBorder,
  parameters: { layout: 'centered' },
  args: {
    active: true,
    paused: false,
    borderWidth: 2,
    shineDuration: 10,
    radius: 'full',
    display: 'inline',
  },
} satisfies Meta<typeof FancyBorder>;

export default meta;
type Story = StoryObj<typeof meta>;

export const OnFilledButton: Story = {
  args: {
    children: <M3eButton variant="filled">Launch Mission</M3eButton>,
  },
};

export const OnTonalButtonCustomColors: Story = {
  args: {
    borderWidth: 3,
    shineDuration: 8,
    colors: ['error', 'warning', 'tertiary'],
    children: <M3eButton variant="tonal">Critical Action</M3eButton>,
  },
};

export const OnHoldButton: Story = {
  args: {
    borderWidth: 3,
    shineDuration: 9,
    children: (
      <HoldButton variant="outlined" shape="rounded">
        Hold to confirm
      </HoldButton>
    ),
  },
};

export const OnCardSurface: Story = {
  args: {
    radius: 'large',
    display: 'block',
    borderWidth: 3,
    shineDuration: 12,
    children: (
      <Card
        variant="filled"
        size="md"
        header="Highlighted Card"
        footer="Powered by FancyBorder atom"
      >
        Animated multi-color border around any MD3 surface.
      </Card>
    ),
  },
};

export const InactivePassthrough: Story = {
  args: {
    active: false,
    children: <M3eButton variant="outlined">Standard Button</M3eButton>,
  },
};
