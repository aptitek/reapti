import type { Meta, StoryObj } from '@storybook/react-vite';
import { cva } from 'styled-system/css';
import { Box, Flex } from 'styled-system/jsx';
import { CardGrid } from '~/components/organisms/card-grid.tsx';
import type { CardItem } from '~/theme/card-zone-math.ts';

const galleryFaceRecipe = cva({
  base: {
    blockSize: 'var(--story-gallery-h, 100%)',
    letterSpacing: 'wide',
  },
});

const galleryBackRecipe = cva({
  base: {
    blockSize: 'var(--story-gallery-back-h, 100%)',
    bg: 'primaryContainer',
    color: 'onPrimaryContainer',
  },
});

const GALLERY_CODES = ['01', '02', '03', '04', '05', '06'] as const;

const GALLERY_CARDS: readonly CardItem[] = GALLERY_CODES.map((num) => ({
  id: `deck-${num}`,
  label: `CARD ${num}`,
  showHolo: true,
  showHoloBack: true,
  showSheen: true,
  elevation: 2,
  frontContent: (
    <Flex align="center" justify="center" className={galleryFaceRecipe()}>
      <Box>{`#${num}`}</Box>
    </Flex>
  ),
  backContent: (
    <Flex align="center" justify="center" className={galleryBackRecipe()}>
      <Box>{'BACK'}</Box>
    </Flex>
  ),
}));

const meta = {
  title: 'Organisms/CardGrid',
  component: CardGrid,
  parameters: { layout: 'padded' },
  args: {
    cards: GALLERY_CARDS,
    title: 'DECK 01',
    allowFullscreen: true,
    flipOnClick: true,
    tiltStrength: 1,
    locale: 'en',
  },
} satisfies Meta<typeof CardGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const InlineDeckGrid: Story = {};

export const FullscreenDeckViewer: Story = {
  args: {
    defaultFullscreen: true,
    columns: 3,
    selectedIds: ['deck-02'],
    onCardSelect: () => undefined,
  },
};

export const EmptyFrenchGallery: Story = {
  args: {
    cards: [],
    locale: 'fr',
  },
};
