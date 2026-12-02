import type { Meta, StoryObj } from '@storybook/react-vite';
import { ScheduleAgenda } from '~/components/molecules/schedule-agenda.tsx';

const meta = {
  title: 'Molecules/ScheduleAgenda',
  component: ScheduleAgenda,
  parameters: { layout: 'padded' },
  args: {
    lang: 'en',
    events: [
      {
        id: 'ag-1',
        title: 'Design System Sync',
        start: '2026-12-01T09:00',
        end: '2026-12-01T10:30',
        tone: 'primary',
      },
    ],
  },
} satisfies Meta<typeof ScheduleAgenda>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const EmptyFrench: Story = {
  args: {
    events: [],
    lang: 'fr',
    locale: 'fr',
  },
};
