import type { Meta, StoryObj } from '@storybook/react-vite';
import { CardPlaceholder } from '~/components/atoms/card-placeholder.tsx';

const meta = {
  title: 'Atoms/CardPlaceholder',
  component: CardPlaceholder,
  parameters: { layout: 'centered' },
  args: {
    label: 'Drop or place a card here',
    status: 'idle',
  },
} satisfies Meta<typeof CardPlaceholder>;

export default meta;
type Story = StoryObj<typeof meta>;

export const IdleSlot: Story = {};

export const ValidDropTarget: Story = {
  args: {
    label: 'Release to place card',
    status: 'valid',
  },
};

export const InvalidDropTarget: Story = {
  args: {
    label: 'Card cannot be placed here',
    status: 'invalid',
  },
};
