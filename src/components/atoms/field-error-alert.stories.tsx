import type { Meta, StoryObj } from '@storybook/react-vite';
import { FieldErrorAlert } from '~/components/atoms/field-error-alert.tsx';

const meta = {
  title: 'Atoms/FieldErrorAlert',
  component: FieldErrorAlert,
  parameters: { layout: 'centered' },
  args: {
    message: 'Please enter a valid email address',
  },
} satisfies Meta<typeof FieldErrorAlert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DefaultAlert: Story = {};
