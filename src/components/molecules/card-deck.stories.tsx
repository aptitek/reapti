import type { Meta, StoryObj } from '@storybook/react-vite';
import { cva } from 'styled-system/css';
import { Box, Flex } from 'styled-system/jsx';
import { CardDeck } from '~/components/molecules/card-deck.tsx';
import { FlipCard } from '~/components/molecules/flip-card.tsx';

const deckBackRecipe = cva({
  base: {
    blockSize: 'var(--story-deck-h, 100%)',
    bg: 'primaryContainer',
    color: 'onPrimaryContainer',
    fontWeight: 'bold',
  },
});

const deckFrontRecipe = cva({
  base: {
    blockSize: 'var(--story-deck-front-h, 100%)',
    letterSpacing: 'wide',
    fontWeight: 'bold',
  },
});

const BACK_FACE = (
  <Flex align="center" justify="center" className={deckBackRecipe()}>
    <Box>{'REAPTI'}</Box>
  </Flex>
);

const TOP_CARD = (
  <FlipCard
    ratio="63/88"
    elevation={3}
    interactive={false}
    showHolo={true}
    ariaLabel="A ♠"
    frontContent={
      <Flex align="center" justify="center" className={deckFrontRecipe()}>
        <Box>{'A ♠'}</Box>
      </Flex>
    }
  />
);

const meta = {
  title: 'Molecules/CardDeck',
  component: CardDeck,
  parameters: { layout: 'centered' },
  args: {
    count: 24,
    faceUp: false,
    variant: 'neat',
    backContent: BACK_FACE,
    topCard: TOP_CARD,
    showCount: true,
    onDraw: () => undefined,
  },
} satisfies Meta<typeof CardDeck>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FaceDownNeatDeck: Story = {};

export const FaceUpCascadedDeck: Story = {
  args: {
    count: 14,
    faceUp: true,
    variant: 'cascaded',
  },
};

export const MessyDiscardPile: Story = {
  args: {
    count: 9,
    faceUp: true,
    variant: 'messy',
  },
};

export const EmptyFrenchDeck: Story = {
  args: {
    count: 0,
    locale: 'fr',
    onEmptyClick: () => undefined,
  },
};
