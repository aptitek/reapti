import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card } from '~/components/atoms/card.tsx';
import { CollectionHeader } from '~/components/atoms/collection-header.tsx';
import { GridTrackLayout } from '~/components/atoms/grid-track-layout.tsx';

const meta = {
  title: 'Atoms/GridTrackLayout',
  component: GridTrackLayout,
  parameters: { layout: 'padded' },
  args: {
    flow: 'auto',
    ariaLabel: 'Course cards',
  },
} satisfies Meta<typeof GridTrackLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ResponsiveAutoFill: Story = {
  render: (args) => (
    <GridTrackLayout
      flow={args.flow}
      ariaLabel={args.ariaLabel}
      header={<CollectionHeader title="Modules" count={3} />}
    >
      <Card size="sm" role="listitem" header="Module 1">
        Foundations
      </Card>
      <Card size="sm" role="listitem" header="Module 2">
        Architecture
      </Card>
      <Card size="sm" role="listitem" header="Module 3">
        Verification
      </Card>
    </GridTrackLayout>
  ),
};

export const EmptyGridState: Story = {
  args: {
    empty: 'No items available yet',
  },
};
