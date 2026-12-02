import type { Meta, StoryObj } from '@storybook/react-vite';
import { cva } from 'styled-system/css';
import { Box } from 'styled-system/jsx';
import { Accordion } from '~/components/molecules/accordion.tsx';

const storyFrameRecipe = cva({
  base: {
    inlineSize: 'var(--story-accordion-w, 640px)',
    maxInlineSize: 'var(--story-accordion-max-w, 92vw)',
    padding: '2',
  },
});

const DEFAULT_ITEMS = [
  {
    id: 'one',
    title: 'Accordion Item #1',
    content:
      'This is the first item accordion body. Opening another section collapses this one by default.',
  },
  {
    id: 'two',
    title: 'Accordion Item #2',
    content:
      'This is the second item accordion body. Material Style 3.0 elevates and separates active panels.',
  },
  {
    id: 'three',
    title: 'Accordion Item #3',
    content:
      'This is the third item accordion body. Keyboard navigation supports ArrowUp, ArrowDown, Home, and End.',
  },
] as const;

const meta = {
  title: 'Molecules/Accordion',
  component: Accordion,
  parameters: { layout: 'centered' },
  decorators: [
    (Story) => (
      <Box className={storyFrameRecipe()}>
        <Story />
      </Box>
    ),
  ],
  args: {
    variant: 'elevated',
    alwaysOpen: false,
    defaultExpandedIds: ['one'],
    items: DEFAULT_ITEMS,
  },
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DefaultElevated: Story = {};

export const Flush: Story = {
  args: {
    variant: 'flush',
    defaultExpandedIds: [],
  },
};

export const AlwaysOpen: Story = {
  args: {
    variant: 'elevated',
    alwaysOpen: true,
    defaultExpandedIds: ['one', 'two'],
  },
};

export const FlushAlwaysOpen: Story = {
  args: {
    variant: 'flush',
    alwaysOpen: true,
    defaultExpandedIds: ['one'],
  },
};

export const OutlinedWithIconsAndDisabled: Story = {
  args: {
    variant: 'outlined',
    defaultExpandedIds: ['architecture'],
    items: [
      {
        id: 'architecture',
        icon: 'architecture',
        title: 'Design Tokens',
        subtitle: 'Solarized & Debug MD3 palettes',
        content:
          'Every surface, border, motion curve, and elevation derives directly from canonical MD3 CSS variables.',
      },
      {
        id: 'a11y',
        icon: 'accessibility_new',
        title: 'Accessibility',
        subtitle: 'WAI-ARIA Accordion pattern',
        content:
          'Semantic heading triggers, aria-expanded/aria-controls bindings, and full keyboard navigation.',
      },
      {
        id: 'archived',
        icon: 'lock',
        title: 'Archived Settings',
        subtitle: 'Disabled item',
        content: 'This content cannot be expanded while disabled.',
        disabled: true,
      },
    ],
  },
};

export const FrenchLocale: Story = {
  args: {
    variant: 'elevated',
    locale: 'fr',
    defaultExpandedIds: ['module-1'],
    items: [
      {
        id: 'module-1',
        icon: 'menu_book',
        title: 'Chapitre 1 — Algèbre linéaire',
        content: 'Espaces vectoriels, matrices et applications linéaires.',
      },
      {
        id: 'module-2',
        icon: 'functions',
        title: 'Chapitre 2 — Analyse réelle',
        content: 'Suites numériques, limites, continuité et dérivabilité.',
      },
    ],
  },
};
