import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Box, Flex } from 'styled-system/jsx';
import { surfaceCard } from 'styled-system/recipes';
import { EditableImage } from '~/components/molecules/editable-image.tsx';
import type { EditableImageProps } from '~/theme/editable-image-state.ts';

const AVATAR_SVG =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#cb4b16"/><stop offset="100%" stop-color="#b58900"/></linearGradient></defs><rect width="240" height="240" fill="url(#a)"/><circle cx="120" cy="92" r="42" fill="#fdf6e3"/><path d="M48 214 C56 164 90 144 120 144 C150 144 184 164 192 214 Z" fill="#fdf6e3"/></svg>'
  );

const ILLUSTRATION_SVG =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#268bd2"/><stop offset="100%" stop-color="#6c71c4"/></linearGradient></defs><rect width="320" height="180" fill="url(#b)"/><circle cx="250" cy="52" r="24" fill="#fdf6e3"/><path d="M0 142 L90 74 L172 130 L236 88 L320 148 L320 180 L0 180 Z" fill="#002b36" opacity="0.6"/></svg>'
  );

function Showcase(props: EditableImageProps) {
  const [lastUrl, setLastUrl] = React.useState(props.defaultSrc ?? '');
  return (
    <Box className={surfaceCard({ size: 'md' })}>
      <EditableImage
        id={props.id}
        defaultSrc={props.defaultSrc}
        resetSrc={props.resetSrc}
        alt={props.alt}
        label={props.label}
        variant={props.variant}
        shape={props.shape}
        aspectRatio={props.aspectRatio}
        size={props.size}
        fallbackIcon={props.fallbackIcon}
        loading={props.loading}
        readOnly={props.readOnly}
        disabled={props.disabled}
        locale={props.locale}
        dataTestId={props.dataTestId}
        onChange={(url) => setLastUrl(url)}
      />
      <Box color="onSurfaceVariant" data-testid="story-image-output">
        {lastUrl}
      </Box>
    </Box>
  );
}

const meta = {
  title: 'Molecules/EditableImage',
  component: EditableImage,
  parameters: { layout: 'padded' },
  args: {
    label: 'Profile avatar',
    alt: 'User avatar',
    variant: 'avatar',
    shape: '7-sided-cookie',
    defaultSrc: AVATAR_SVG,
    size: 'md',
  },
} satisfies Meta<typeof EditableImage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const EditableAvatarCookie: Story = {
  args: {
    id: 'avatar-cookie',
    dataTestId: 'editable-avatar',
  },
  render: (args) => <Showcase {...args} />,
};

export const EditableIllustration: Story = {
  args: {
    id: 'course-illustration',
    label: 'Course illustration',
    alt: 'Mountain landscape illustration',
    variant: 'illustration',
    shape: undefined,
    aspectRatio: '16/9',
    defaultSrc: ILLUSTRATION_SVG,
    dataTestId: 'editable-illustration',
  },
  render: (args) => <Showcase {...args} />,
};

export const ReadOnlyMaskedAvatar: Story = {
  args: {
    id: 'readonly-avatar',
    variant: 'avatar',
    shape: 'sunny',
    defaultSrc: AVATAR_SVG,
    readOnly: true,
    dataTestId: 'readonly-avatar',
  },
  render: (args) => <EditableImage {...args} />,
};

export const LoadingAndFallbacks: Story = {
  render: () => (
    <Flex css={{ gap: '6', flexWrap: 'wrap', alignItems: 'flex-start' }}>
      <EditableImage
        id="skel-avatar"
        variant="avatar"
        shape="circle"
        loading
        readOnly
        dataTestId="eimg-loading-avatar"
      />
      <EditableImage
        id="fb-avatar"
        variant="avatar"
        shape="6-sided-cookie"
        readOnly
        dataTestId="eimg-fallback-avatar"
      />
      <EditableImage
        id="fb-illu"
        variant="illustration"
        aspectRatio="16/9"
        readOnly
        dataTestId="eimg-fallback-illustration"
      />
    </Flex>
  ),
};

export const MaterialShapeGallery: Story = {
  render: () => (
    <Flex css={{ gap: '4', flexWrap: 'wrap', alignItems: 'center' }}>
      <EditableImage
        variant="avatar"
        shape="circle"
        size="sm"
        defaultSrc={AVATAR_SVG}
        readOnly
        dataTestId="shape-circle"
      />
      <EditableImage
        variant="avatar"
        shape="4-sided-cookie"
        size="sm"
        defaultSrc={AVATAR_SVG}
        readOnly
        dataTestId="shape-cookie-4"
      />
      <EditableImage
        variant="avatar"
        shape="7-sided-cookie"
        size="sm"
        defaultSrc={AVATAR_SVG}
        readOnly
        dataTestId="shape-cookie-7"
      />
      <EditableImage
        variant="avatar"
        shape="12-sided-cookie"
        size="sm"
        defaultSrc={AVATAR_SVG}
        readOnly
        dataTestId="shape-cookie-12"
      />
      <EditableImage
        variant="avatar"
        shape="flower"
        size="sm"
        defaultSrc={AVATAR_SVG}
        readOnly
        dataTestId="shape-flower"
      />
      <EditableImage
        variant="avatar"
        shape="arch"
        size="sm"
        defaultSrc={AVATAR_SVG}
        readOnly
        dataTestId="shape-arch"
      />
    </Flex>
  ),
};
