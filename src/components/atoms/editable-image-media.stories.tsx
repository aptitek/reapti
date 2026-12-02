import type { Meta, StoryObj } from '@storybook/react-vite';
import { Box } from 'styled-system/jsx';
import { EditableImageMedia } from '~/components/atoms/editable-image-media.tsx';

const SAMPLE_IMG =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#268bd2"/><stop offset="100%" stop-color="#2aa198"/></linearGradient></defs><rect width="320" height="180" fill="url(#g)"/><circle cx="240" cy="54" r="26" fill="#fdf6e3" opacity="0.9"/><path d="M0 140 L95 76 L175 128 L235 92 L320 148 L320 180 L0 180 Z" fill="#073642" opacity="0.65"/></svg>'
  );

const noop = () => undefined;

const meta = {
  title: 'Atoms/EditableImageMedia',
  component: EditableImageMedia,
  parameters: { layout: 'centered' },
  args: {
    mode: 'image',
    src: SAMPLE_IMG,
    alt: 'Sample graphic',
    shape: '7-sided-cookie',
    fallbackIcon: 'person',
    canEdit: true,
    testId: 'editable-image-media',
    onBrowse: noop,
    onKeyDown: noop,
    onImgLoad: noop,
    onImgError: noop,
  },
} satisfies Meta<typeof EditableImageMedia>;

export default meta;
type Story = StoryObj<typeof meta>;

export const MaskedCookie: Story = {
  render: (args) => (
    <Box
      className="eimg"
      data-variant="avatar"
      data-aspect="1/1"
      data-size="md"
      data-editable="true"
    >
      <EditableImageMedia {...args} />
    </Box>
  ),
};

export const SkeletonLoading: Story = {
  args: { mode: 'loading', shape: 'circle', canEdit: false },
  render: (args) => (
    <Box
      className="eimg"
      data-variant="avatar"
      data-aspect="1/1"
      data-size="md"
    >
      <EditableImageMedia {...args} />
    </Box>
  ),
};

export const FallbackLandscape: Story = {
  args: {
    mode: 'fallback',
    shape: undefined,
    fallbackIcon: 'landscape',
    canEdit: false,
  },
  render: (args) => (
    <Box
      className="eimg"
      data-variant="illustration"
      data-aspect="16/9"
      data-size="md"
    >
      <EditableImageMedia {...args} />
    </Box>
  ),
};
