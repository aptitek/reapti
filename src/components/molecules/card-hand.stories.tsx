import type { Meta, StoryObj } from '@storybook/react-vite';
import { cva } from 'styled-system/css';
import { Box, Flex } from 'styled-system/jsx';
import { CardHand } from '~/components/molecules/card-hand.tsx';
import { FlipCard } from '~/components/molecules/flip-card.tsx';
import type { CardItem } from '~/theme/card-zone-math.ts';

const handFaceRecipe = cva({
  base: {
    blockSize: 'var(--story-hand-face-h, 100%)',
    padding: '3',
    boxSizing: 'border-box',
  },
});

const suitMarkRecipe = cva({
  base: {
    letterSpacing: 'wide',
    textAlign: 'center',
  },
});

const rankRightRecipe = cva({
  base: {
    textAlign: 'right',
    fontWeight: 'bold',
  },
});

function makePlayingCard(code: string, suit: string): CardItem {
  return {
    id: code.toLowerCase(),
    label: `${code} ${suit}`,
    content: (
      <FlipCard
        ratio="63/88"
        elevation={3}
        interactive={false}
        tiltStrength={0.6}
        showSheen={true}
        ariaLabel={`${code} ${suit}`}
        frontContent={
          <Flex
            direction="column"
            justify="space-between"
            className={handFaceRecipe()}
          >
            <Box>{code}</Box>
            <Box className={suitMarkRecipe()}>{suit}</Box>
            <Box aria-hidden="true" className={rankRightRecipe()}>
              {code}
            </Box>
          </Flex>
        }
      />
    ),
  };
}

const HAND_CARDS: readonly CardItem[] = [
  makePlayingCard('A', '♠'),
  makePlayingCard('K', '♥'),
  makePlayingCard('Q', '♦'),
  makePlayingCard('J', '♣'),
  makePlayingCard('10', '♠'),
];

const meta = {
  title: 'Molecules/CardHand',
  component: CardHand,
  parameters: { layout: 'centered' },
  args: {
    cards: HAND_CARDS,
    layout: 'fan',
    selectionMode: 'single',
    draggable: true,
    locale: 'en',
  },
} satisfies Meta<typeof CardHand>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FannedHand: Story = {};

export const MultiSelectLinear: Story = {
  args: {
    layout: 'linear',
    selectionMode: 'multiple',
    defaultSelectedIds: ['a', 'q'],
  },
};

export const CompactFrenchHand: Story = {
  args: {
    layout: 'compact',
    locale: 'fr',
  },
};

export const EmptyHand: Story = {
  args: {
    cards: [],
    locale: 'fr',
  },
};
