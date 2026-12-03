import type { Meta, StoryObj } from '@storybook/react-vite';
import { M3eIcon } from '@m3e/react/icon';
import {
  PillNavRail,
  type PillNavRailItem,
} from '~/components/molecules/pill-nav-rail.tsx';
import { Switch } from '~/components/atoms/switch.tsx';

const SAMPLE_ITEMS: readonly PillNavRailItem[] = [
  { id: 'home', label: 'Home', icon: 'home', selectedIcon: 'home' },
  { id: 'courses', label: 'Courses', icon: 'school', badge: 3 },
  { id: 'calendar', label: 'Schedule', icon: 'calendar_month' },
  { id: 'settings', label: 'Settings', icon: 'settings', disabled: true },
];

const meta = {
  title: 'Molecules/PillNavRail',
  component: PillNavRail,
  parameters: { layout: 'centered' },
  args: {
    items: SAMPLE_ITEMS,
    mode: 'expanded',
    side: 'left',
    defaultIndex: 0,
  },
} satisfies Meta<typeof PillNavRail>;

export default meta;
type Story = StoryObj<typeof meta>;

export const CompactHoverPills: Story = {
  args: {
    mode: 'compact',
  },
};

export const ExpandedRail: Story = {
  args: {
    mode: 'expanded',
    selectedId: 'courses',
    header: <M3eIcon name="menu" />,
  },
};

export const RightSideRail: Story = {
  args: {
    mode: 'compact',
    side: 'right',
    selectedIndex: 2,
  },
};

export const SectionsHomeAndControls: Story = {
  args: {
    mode: 'expanded',
    home: <M3eIcon name="rocket_launch" />,
    items: [
      { id: 'home', label: 'Home', icon: 'home', selectedIcon: 'home' },
      { id: 'courses', label: 'Courses', icon: 'school', badge: 3 },
      {
        id: 'calendar',
        label: 'Schedule',
        icon: 'calendar_month',
        separator: true,
      },
      {
        id: 'settings',
        label: 'Settings',
        icon: 'settings',
        section: 'bottom',
        separator: true,
      },
    ],
    children: <Switch ariaLabel="Dark mode" />,
  },
};
