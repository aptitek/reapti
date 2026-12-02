import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Box } from 'styled-system/jsx';
import { ItemGrid } from '~/components/molecules/item-grid.tsx';
import type { ItemGridEntry, ItemGridProps } from '~/theme/item-grid-state.ts';

function CourseTile({
  code,
  title,
  meta,
}: {
  readonly code: string;
  readonly title: string;
  readonly meta: string;
}) {
  return (
    <Box css={{ display: 'flex', flexDirection: 'column', gap: '2' }}>
      <Box className="ig_count">{code}</Box>
      <Box css={{ fontWeight: '700', fontSize: 'md' }}>{title}</Box>
      <Box css={{ color: 'onSurfaceVariant' }}>{meta}</Box>
    </Box>
  );
}

const makeEntries = (start: number, count: number): readonly ItemGridEntry[] =>
  Array.from({ length: count }, (_, idx) => {
    const num = start + idx + 1;
    return {
      id: `module-${num}`,
      label: `Module ${num}`,
      content: (
        <CourseTile
          code={`M3E-${String(num).padStart(2, '0')}`}
          title={`Expressive Module ${num}`}
          meta={`${12 + (num % 5) * 4} lessons · Interactive`}
        />
      ),
    };
  });

const INITIAL_ITEMS = makeEntries(0, 9);

function InfiniteDemo(props: ItemGridProps) {
  const [items, setItems] = React.useState<readonly ItemGridEntry[]>(
    props.items
  );
  const [loading, setLoading] = React.useState(Boolean(props.loading));
  const hasMore = items.length < 24;

  const handleLoadMore = () => {
    if (loading || !hasMore) return;
    setLoading(true);
    setTimeout(() => {
      setItems((prev) => [...prev, ...makeEntries(prev.length, 6)]);
      setLoading(false);
    }, 320);
  };

  return (
    <ItemGrid
      id={props.id}
      items={items}
      orientation={props.orientation}
      tracks={props.tracks}
      defaultCollapsed={props.defaultCollapsed}
      collapsible={props.collapsible}
      allowOrientationToggle={props.allowOrientationToggle}
      title={props.title}
      elevation={props.elevation}
      spacing={props.spacing}
      loading={loading}
      hasMore={hasMore}
      skeletonCount={props.skeletonCount}
      locale={props.locale}
      onLoadMore={handleLoadMore}
    />
  );
}

const meta = {
  title: 'Molecules/ItemGrid',
  component: ItemGrid,
  parameters: { layout: 'padded' },
  args: {
    items: INITIAL_ITEMS,
    orientation: 'vertical',
    tracks: 3,
    title: 'Curriculum Modules',
    collapsible: true,
    allowOrientationToggle: true,
    elevation: 2,
    spacing: 'md',
    hasMore: true,
  },
} satisfies Meta<typeof ItemGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const VerticalThreeColumns: Story = {
  render: (args) => <InfiniteDemo {...args} />,
};

export const HorizontalTwoRows: Story = {
  args: {
    orientation: 'horizontal',
    tracks: 2,
    title: 'Horizontal Two-Row Rail',
    allowOrientationToggle: true,
    elevation: 2,
    spacing: 'md',
  },
  render: (args) => <InfiniteDemo {...args} />,
};

export const LazyLoadingSkeletons: Story = {
  args: {
    items: makeEntries(0, 6),
    orientation: 'vertical',
    tracks: 3,
    loading: true,
    hasMore: true,
    skeletonCount: 3,
    title: 'Loading Next Batch',
    elevation: 1,
  },
};

export const EmptySkeletonState: Story = {
  args: {
    items: [],
    orientation: 'vertical',
    tracks: 3,
    skeletonCount: 6,
    title: 'Fetching Catalog',
    elevation: 1,
  },
};

export const CollapsedFrenchElevated: Story = {
  args: {
    items: INITIAL_ITEMS,
    orientation: 'horizontal',
    tracks: 2,
    defaultCollapsed: true,
    title: 'Modules du programme',
    locale: 'fr',
    elevation: 3,
    spacing: 'lg',
  },
};
