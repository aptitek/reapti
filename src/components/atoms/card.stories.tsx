import type { Meta, StoryObj } from '@storybook/react-vite';
import { M3eButton } from '@m3e/react/button';
import { Card } from '~/components/atoms/card.tsx';

const meta = {
  title: 'Atoms/Card',
  component: Card,
  parameters: { layout: 'centered' },
  args: {
    variant: 'filled',
    size: 'md',
    header: 'Material 3 Card',
    children: 'Atomic MD3 card backed by M3eCard and Panda surfaceCard recipe.',
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FilledDefault: Story = {};

export const ElevatedWithActions: Story = {
  args: {
    variant: 'elevated',
    size: 'lg',
    actions: <M3eButton variant="tonal">Explore</M3eButton>,
    footer: 'Updated today',
  },
};

export const OutlinedCompact: Story = {
  args: {
    variant: 'outlined',
    size: 'sm',
    actionable: true,
  },
};
