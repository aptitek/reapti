import type { Meta, StoryObj } from '@storybook/react-vite';
import { css } from 'styled-system/css';
import { Box } from 'styled-system/jsx';
import { AvatarOverflowCard } from '~/components/molecules/avatar-overflow-card.tsx';
import type { AvatarItem } from '~/theme/avatar-state.ts';

const noop = () => undefined;

const SAMPLE_ITEMS: readonly AvatarItem[] = [
  {
    id: 'claire',
    name: 'Claire Moreau',
    subtitle: 'Design Lead',
    tone: 'primary',
    shape: '7-sided-cookie',
    href: '#claire',
  },
  {
    id: 'lucas',
    name: 'Lucas Bernard',
    subtitle: 'Frontend Architect',
    tone: 'secondary',
    shape: 'flower',
  },
  {
    id: 'nadia',
    name: 'Nadia Benali',
    subtitle: 'Accessibility QA',
    tone: 'tertiary',
    shape: 'sunny',
    href: '#nadia',
  },
  {
    id: 'hugo',
    name: 'Hugo Lefevre',
    subtitle: 'Platform Engineer',
    tone: 'info',
    shape: '4-leaf-clover',
  },
];

const stageClass = css({
  position: 'relative',
  minBlockSize: 'md',
  minInlineSize: 'sm',
});

const meta = {
  title: 'Molecules/AvatarOverflowCard',
  component: AvatarOverflowCard,
  parameters: { layout: 'centered' },
  decorators: [
    (Story) => (
      <Box className={stageClass}>
        <Story />
      </Box>
    ),
  ],
  args: {
    items: SAMPLE_ITEMS,
    open: true,
    cardId: 'overflow-card-demo',
    align: 'start',
    onClose: noop,
  },
} satisfies Meta<typeof AvatarOverflowCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DefaultOpen: Story = {};

export const WithExtraMembersFooter: Story = {
  args: {
    extraCount: 24,
    locale: 'fr',
    shape: 'hexagon',
  },
};

export const CompactGridLayout: Story = {
  args: {
    layout: 'grid',
    extraCount: 18,
    shape: '7-sided-cookie',
  },
};
