import type { Meta, StoryObj } from '@storybook/react-vite';
import { Box } from 'styled-system/jsx';
import { EditableImageControls } from '~/components/atoms/editable-image-controls.tsx';

const noop = () => undefined;

const meta = {
  title: 'Atoms/EditableImageControls',
  component: EditableImageControls,
  parameters: { layout: 'centered' },
  args: {
    inputId: 'story-eimg-url',
    errorId: 'story-eimg-error',
    testId: 'editable-image-controls',
    urlValue: 'https://aptispace.fr/assets/course-cover.webp',
    canReset: true,
    errorKey: null,
    onUrlInput: noop,
    onPaste: noop,
    onReset: noop,
  },
} satisfies Meta<typeof EditableImageControls>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Box className="eimg" data-variant="illustration" data-size="md">
      <EditableImageControls {...args} />
    </Box>
  ),
};

export const WithError: Story = {
  args: {
    urlValue: 'javascript:alert(1)',
    errorKey: 'editableImageErrUnsafeUrl',
    locale: 'fr',
  },
  render: (args) => (
    <Box
      className="eimg"
      data-variant="illustration"
      data-size="md"
      data-invalid="true"
    >
      <EditableImageControls {...args} />
    </Box>
  ),
};
