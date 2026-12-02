import type { Meta, StoryObj } from '@storybook/react-vite';
import { SplitChip } from '~/components/molecules/split-chip.tsx';

const meta = {
  title: 'Molecules/SplitChip',
  component: SplitChip,
  parameters: { layout: 'centered' },
  args: {
    shape: 'pill',
    variant: 'tonal',
    size: 'md',
    separator: 'gap',
    segments: [
      { id: 'status', icon: 'check_circle', label: 'Active', tone: 'primary' },
      {
        id: 'room',
        icon: 'meeting_room',
        label: 'Room B12',
        tone: 'secondary',
      },
      {
        id: 'schedule',
        icon: 'schedule',
        label: '14:30',
        tone: 'tertiary',
        href: '#schedule-1430',
      },
    ],
  },
} satisfies Meta<typeof SplitChip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const PillGapTonal: Story = {};

export const ChipDividerOutlined: Story = {
  args: {
    shape: 'chip',
    variant: 'outlined',
    separator: 'divider',
    segments: [
      { id: 'branch', icon: 'fork_right', label: 'main', tone: 'primary' },
      { id: 'build', icon: 'verified', label: 'Passing', tone: 'info' },
      {
        id: 'commit',
        icon: 'commit',
        label: 'a4f9c2',
        tone: 'secondary',
        href: '#commit-a4f9c2',
      },
    ],
  },
};

export const ArbitraryFiveSegments: Story = {
  args: {
    shape: 'pill',
    variant: 'filled',
    size: 'md',
    separator: 'gap',
    segments: [
      { id: 'env', icon: 'cloud', label: 'Prod', tone: 'primary' },
      { id: 'region', icon: 'public', label: 'EU-West', tone: 'secondary' },
      { id: 'latency', icon: 'speed', label: '18ms', tone: 'info' },
      { id: 'alerts', icon: 'warning', label: '2 alerts', tone: 'warning' },
      {
        id: 'logs',
        icon: 'open_in_new',
        label: 'Logs',
        tone: 'tertiary',
        href: '#logs',
        target: '_blank',
      },
    ],
  },
};

export const ElevatedDividerLarge: Story = {
  args: {
    shape: 'chip',
    variant: 'elevated',
    size: 'lg',
    separator: 'divider',
    locale: 'fr',
    segments: [
      { id: 'module', icon: 'menu_book', label: 'Algèbre', tone: 'primary' },
      { id: 'level', icon: 'stairs', label: 'L2', tone: 'surface' },
      {
        id: 'syllabus',
        icon: 'description',
        label: 'Programme',
        tone: 'tertiary',
        href: '#syllabus',
      },
    ],
  },
};

export const CompactSmallWithIconLink: Story = {
  args: {
    shape: 'pill',
    variant: 'tonal',
    size: 'sm',
    separator: 'gap',
    segments: [
      { id: 'err', icon: 'error', label: '3 errors', tone: 'error' },
      {
        id: 'inspect',
        icon: 'arrow_forward',
        tone: 'primary',
        href: '#inspect-errors',
        ariaLabel: 'Inspect errors',
      },
    ],
  },
};

export const ChevronTonalPipeline: Story = {
  args: {
    shape: 'chevron',
    variant: 'tonal',
    size: 'md',
    separator: 'gap',
    segments: [
      { id: 'draft', icon: 'edit_note', label: 'Draft', tone: 'surface' },
      { id: 'review', icon: 'rate_review', label: 'Review', tone: 'info' },
      { id: 'approved', icon: 'verified', label: 'Approved', tone: 'primary' },
      {
        id: 'publish',
        icon: 'rocket_launch',
        label: 'Publish',
        tone: 'tertiary',
        href: '#publish',
      },
    ],
  },
};

export const ChevronOutlinedSteps: Story = {
  args: {
    shape: 'chevron',
    variant: 'outlined',
    size: 'md',
    separator: 'gap',
    segments: [
      { id: 'course', icon: 'school', label: 'Physics', tone: 'primary' },
      { id: 'unit', icon: 'science', label: 'Optics', tone: 'secondary' },
      {
        id: 'quiz',
        icon: 'quiz',
        label: 'Quiz',
        tone: 'tertiary',
        href: '#quiz',
      },
    ],
  },
};

export const ChevronFilledLarge: Story = {
  args: {
    shape: 'chevron',
    variant: 'filled',
    size: 'lg',
    separator: 'divider',
    segments: [
      { id: 'build', icon: 'build', label: 'Build', tone: 'primary' },
      { id: 'test', icon: 'science', label: 'Test', tone: 'secondary' },
      { id: 'stage', icon: 'layers', label: 'Stage', tone: 'info' },
      {
        id: 'prod',
        icon: 'cloud_done',
        label: 'Prod',
        tone: 'tertiary',
        href: '#prod',
      },
    ],
  },
};

export const ChevronElevatedSmall: Story = {
  args: {
    shape: 'chevron',
    variant: 'elevated',
    size: 'sm',
    separator: 'gap',
    segments: [
      { id: 'home', icon: 'home', label: 'Home', tone: 'surface' },
      { id: 'catalog', icon: 'menu_book', label: 'Catalog', tone: 'primary' },
      {
        id: 'lesson',
        icon: 'play_circle',
        label: 'Lesson 4',
        tone: 'secondary',
        href: '#lesson-4',
      },
    ],
  },
};
