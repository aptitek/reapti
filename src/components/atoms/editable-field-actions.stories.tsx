import type { Meta, StoryObj } from '@storybook/react-vite';
import { EditableFieldActions } from '~/components/atoms/editable-field-actions.tsx';

const noop = () => undefined;

const meta = {
  title: 'Atoms/EditableFieldActions',
  component: EditableFieldActions,
  parameters: { layout: 'centered' },
  args: {
    editing: false,
    canEdit: true,
    testId: 'editable-actions',
    onEnterEdit: noop,
    onConfirm: noop,
    onCancel: noop,
  },
} satisfies Meta<typeof EditableFieldActions>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ReadOnlyPencil: Story = {};

export const EditingConfirmCancel: Story = {
  args: { editing: true },
};
