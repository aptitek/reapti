import type { Meta, StoryObj } from '@storybook/react-vite';
import { SplitChipSegmentItem } from '~/components/atoms/split-chip-segment.tsx';

const meta = {
  title: 'Atoms/SplitChipSegmentItem',
  component: SplitChipSegmentItem,
  parameters: { layout: 'centered' },
  args: {
    segment: {
      id: 'course',
      icon: 'school',
      label: 'Mathematics',
      tone: 'primary',
    },
    position: 'only',
    tone: 'primary',
    testId: 'split-chip-segment-demo',
  },
} satisfies Meta<typeof SplitChipSegmentItem>;

export default meta;
type Story = StoryObj<typeof meta>;

export const StaticSegment: Story = {};

export const LinkSegment: Story = {
  args: {
    segment: {
      id: 'docs',
      icon: 'open_in_new',
      label: 'Documentation',
      href: '#documentation',
      target: '_blank',
      tone: 'tertiary',
    },
    tone: 'tertiary',
  },
};
