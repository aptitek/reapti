import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { cva } from 'styled-system/css';
import { Box, Flex } from 'styled-system/jsx';
import { CardDeck } from '~/components/organisms/card-deck.tsx';
import { CardDropZone } from '~/components/organisms/card-drop-zone.tsx';
import { CardHand } from '~/components/organisms/card-hand.tsx';
import type { CardItem } from '~/theme/card-zone-math.ts';

const zoneCardFaceRecipe = cva({
  base: {
    blockSize: 'var(--story-zone-card-h, 100%)',
    padding: '2',
    fontWeight: 'bold',
  },
});

const zoneCardBackRecipe = cva({
  base: {
    blockSize: 'var(--story-zone-back-h, 100%)',
    bg: 'tertiaryContainer',
    color: 'onTertiaryContainer',
    fontWeight: 'bold',
  },
});

const tabletopBoardRecipe = cva({
  base: {
    gap: '6',
    padding: '4',
  },
});

const tabletopRowRecipe = cva({
  base: {
    gap: '6',
  },
});

function buildCard(id: string, title: string): CardItem {
  return {
    id,
    label: title,
    showSheen: true,
    elevation: 2,
    frontContent: (
      <Flex align="center" justify="center" className={zoneCardFaceRecipe()}>
        <Box>{title}</Box>
      </Flex>
    ),
    backContent: (
      <Flex align="center" justify="center" className={zoneCardBackRecipe()}>
        <Box>{'BACK'}</Box>
      </Flex>
    ),
  };
}

const INITIAL_POOL: readonly CardItem[] = [
  buildCard('sol-1', 'SOL 01'),
  buildCard('sol-2', 'SOL 02'),
  buildCard('sol-3', 'SOL 03'),
  buildCard('sol-4', 'SOL 04'),
];

function InteractiveTabletop() {
  const [deck, setDeck] = React.useState<readonly CardItem[]>([
    INITIAL_POOL[3],
  ]);
  const [hand, setHand] = React.useState<readonly CardItem[]>(
    INITIAL_POOL.slice(0, 3)
  );
  const [placed, setPlaced] = React.useState<readonly CardItem[]>([]);
  const [selected, setSelected] = React.useState<readonly string[]>([]);

  const drawFromDeck = () => {
    const [top, ...rest] = deck;
    if (!top) return;
    setDeck(rest);
    setHand([...hand, top]);
  };

  const moveToZone = (cardId: string) => {
    const found = hand.find((c) => c.id === cardId);
    if (!found) return;
    setHand(hand.filter((c) => c.id !== cardId));
    setPlaced([...placed, found]);
    setSelected([]);
  };

  const placeSelected = () => {
    const firstId = selected[0];
    if (firstId) moveToZone(firstId);
  };

  return (
    <Flex direction="column" align="center" className={tabletopBoardRecipe()}>
      <Flex align="center" className={tabletopRowRecipe()}>
        <CardDeck
          count={deck.length}
          variant="cascaded"
          tiltStrength={1}
          backContent={<Box>{'DECK'}</Box>}
          onDraw={drawFromDeck}
          dataTestId="tabletop-deck"
        />
        <CardDropZone
          zoneId="arena"
          label="ARENA"
          variant="tonal"
          layout="row"
          cards={placed}
          flipOnClick={true}
          tiltStrength={1}
          status={selected.length > 0 ? 'active' : undefined}
          onCardDrop={(id) => moveToZone(id)}
          onZoneActivate={placeSelected}
          dataTestId="tabletop-zone"
        />
      </Flex>
      <CardHand
        cards={hand}
        selectedIds={selected}
        onSelectionChange={setSelected}
        flipOnClick={true}
        tiltStrength={1}
        draggable={true}
        dataTestId="tabletop-hand"
      />
    </Flex>
  );
}

const meta = {
  title: 'Organisms/CardDropZone',
  component: CardDropZone,
  parameters: { layout: 'centered' },
  args: {
    zoneId: 'slot-1',
    label: 'ARENA',
    variant: 'outlined',
    layout: 'stack',
    tiltStrength: 1,
    locale: 'en',
  },
} satisfies Meta<typeof CardDropZone>;

export default meta;
type Story = StoryObj<typeof meta>;

export const EmptyDropZone: Story = {};

export const ValidHighlightZone: Story = {
  args: {
    status: 'valid',
    variant: 'tonal',
  },
};

export const InvalidFrenchZone: Story = {
  args: {
    status: 'invalid',
    locale: 'fr',
  },
};

export const OccupiedCascadeZone: Story = {
  args: {
    layout: 'cascade',
    variant: 'elevated',
    flipOnClick: true,
    cards: INITIAL_POOL.slice(0, 2),
  },
};

export const FullTabletopLoop: Story = {
  render: () => <InteractiveTabletop />,
};
