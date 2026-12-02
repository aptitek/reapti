import type { Meta, StoryObj } from '@storybook/react-vite';
import { cva } from 'styled-system/css';
import { Box } from 'styled-system/jsx';
import { AccordionItem } from '~/components/atoms/accordion-item.tsx';

const itemFrameRecipe = cva({
  base: {
    inlineSize: 'var(--story-accordion-item-w, 560px)',
    maxInlineSize: 'var(--story-accordion-item-max-w, 92vw)',
    padding: '2',
  },
});

const meta = {
  title: 'Atoms/AccordionItem',
  component: AccordionItem,
  parameters: { layout: 'centered' },
  decorators: [
    (Story) => (
      <Box className={itemFrameRecipe()}>
        <Story />
      </Box>
    ),
  ],
  args: {
    item: {
      id: 'item-1',
      title: 'Accordion Item #1',
      subtitle: 'Material Design 3 expansion panel',
      icon: 'layers',
      content:
        'This is the first accordion item body styled with Material Style 3.0 tokens.',
    },
    expanded: true,
    position: 'only',
    triggerId: 'demo-header-1',
    panelId: 'demo-panel-1',
    testId: 'accordion-item-demo',
    onToggle: () => undefined,
    onKeyDown: () => undefined,
  },
} satisfies Meta<typeof AccordionItem>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ExpandedItem: Story = {};

export const CollapsedItem: Story = {
  args: {
    expanded: false,
  },
};

export const DisabledItem: Story = {
  args: {
    expanded: false,
    item: {
      id: 'item-disabled',
      title: 'Locked Section',
      subtitle: 'Unavailable in read-only mode',
      icon: 'lock',
      content: 'Hidden content.',
      disabled: true,
    },
  },
};
