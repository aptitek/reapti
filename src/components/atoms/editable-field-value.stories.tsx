import type { Meta, StoryObj } from '@storybook/react-vite';
import { EditableFieldValue } from '~/components/atoms/editable-field-value.tsx';

const noop = () => undefined;

const meta = {
  title: 'Atoms/EditableFieldValue',
  component: EditableFieldValue,
  parameters: { layout: 'centered' },
  args: {
    affix: { prefix: '', separator: '@', suffix: 'aptispace.fr' },
    editing: false,
    canEdit: true,
    displayText: 'alice.martin',
    seedDraft: 'alice.martin',
    placeholderText: 'Click to edit',
    ariaName: 'Academic Email',
    errorId: 'email-error',
    testId: 'editable-value',
    hasError: false,
    onEnterEdit: noop,
    onInput: noop,
    onReadKeyDown: noop,
    onEditKeyDown: noop,
    onBlur: noop,
  },
} satisfies Meta<typeof EditableFieldValue>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ReadOnlyEmailRow: Story = {};

export const EditingEmailRow: Story = {
  args: { editing: true },
};
