import type { Meta, StoryObj } from '@storybook/react-vite';
import { M3eIcon } from '@m3e/react/icon';
import { M3eIconButton } from '@m3e/react/icon-button';
import { CollectionHeader } from '~/components/atoms/collection-header.tsx';

const meta = {
  title: 'Atoms/CollectionHeader',
  component: CollectionHeader,
  parameters: { layout: 'centered' },
  args: {
    title: 'Deck Gallery',
    count: 12,
  },
} satisfies Meta<typeof CollectionHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DefaultHeader: Story = {};

export const WithIconActions: Story = {
  args: {
    title: 'Courses',
    count: 8,
    actions: (
      <M3eIconButton variant="tonal" aria-label="Expand gallery">
        <M3eIcon name="open_in_full" aria-hidden="true" />
      </M3eIconButton>
    ),
  },
};
