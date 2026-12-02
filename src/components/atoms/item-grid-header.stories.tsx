import type { Meta, StoryObj } from '@storybook/react-vite';
import { Box } from 'styled-system/jsx';
import { ItemGridHeader } from '~/components/atoms/item-grid-header.tsx';

const meta = {
  title: 'Atoms/ItemGridHeader',
  component: ItemGridHeader,
  parameters: { layout: 'padded' },
  decorators: [
    (Story) => (
      <Box>
        <Story />
        <Box id="demo-viewport" />
      </Box>
    ),
  ],
  args: {
    title: 'Curriculum Modules',
    count: 12,
    orientation: 'vertical',
    collapsed: false,
    collapsible: true,
    allowOrientationToggle: true,
    viewportId: 'demo-viewport',
    onToggleCollapse: () => undefined,
    onToggleOrientation: () => undefined,
  },
} satisfies Meta<typeof ItemGridHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ExpandedVertical: Story = {};

export const CollapsedHorizontalFrench: Story = {
  args: {
    title: 'Modules du programme',
    orientation: 'horizontal',
    collapsed: true,
    locale: 'fr',
  },
};
