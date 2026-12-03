import type { Meta, StoryObj } from '@storybook/react-vite';
import { css } from 'styled-system/css';
import { Box } from 'styled-system/jsx';
import { AvatarStack } from '~/components/organisms/avatar-stack.tsx';
import type { AvatarItem } from '~/theme/avatar-state.ts';

const makeSvg = (bg: string, fg: string): string =>
  `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="${bg}"/><circle cx="40" cy="30" r="15" fill="${fg}"/><path d="M16 74c4-15 14-23 24-23s20 8 24 23" fill="${fg}"/></svg>`;

const TEAM_MEMBERS: readonly AvatarItem[] = [
  {
    id: 'ada',
    name: 'Ada Lovelace',
    subtitle: 'Principal Engineer',
    src: makeSvg('%23268bd2', '%23fdf6e3'),
    tone: 'primary',
    href: '#member-ada',
  },
  {
    id: 'alan',
    name: 'Alan Turing',
    subtitle: 'Cryptography',
    src: makeSvg('%232aa198', '%23fdf6e3'),
    tone: 'secondary',
    href: '#alan',
  },
  {
    id: 'grace',
    name: 'Grace Hopper',
    subtitle: 'Compiler Lead',
    src: makeSvg('%236c71c4', '%23fdf6e3'),
    tone: 'tertiary',
    href: '#grace',
  },
  {
    id: 'katherine',
    name: 'Katherine Johnson',
    subtitle: 'Orbital Math',
    src: makeSvg('%23cb4b16', '%23fdf6e3'),
    tone: 'warning',
    href: '#katherine',
  },
  {
    id: 'margaret',
    name: 'Margaret Hamilton',
    subtitle: 'Flight Systems',
    tone: 'primary',
    href: '#margaret',
  },
  {
    id: 'barbara',
    name: 'Barbara Liskov',
    subtitle: 'Type Systems',
    tone: 'secondary',
  },
  {
    id: 'linus',
    name: 'Linus Torvalds',
    subtitle: 'Kernel Maintainer',
    tone: 'info',
  },
  {
    id: 'tim',
    name: 'Tim Berners-Lee',
    subtitle: 'Web Standards',
    tone: 'tertiary',
  },
  {
    id: 'radia',
    name: 'Radia Perlman',
    subtitle: 'Network Protocols',
    tone: 'surface',
  },
];

const MIXED_SHAPE_MEMBERS: readonly AvatarItem[] = [
  {
    id: 'm1',
    name: 'Camille Laurent',
    subtitle: 'Product Design',
    shape: '7-sided-cookie',
    tone: 'primary',
    href: '#camille',
  },
  {
    id: 'm2',
    name: 'Sami Haddad',
    subtitle: 'Motion Systems',
    shape: 'flower',
    tone: 'secondary',
    href: '#sami',
  },
  {
    id: 'm3',
    name: 'Elena Rossi',
    subtitle: 'Design Tokens',
    shape: 'sunny',
    tone: 'tertiary',
    href: '#elena',
  },
  {
    id: 'm4',
    name: 'Noah Moreau',
    subtitle: 'Frontend Core',
    shape: '4-leaf-clover',
    tone: 'info',
    href: '#noah',
  },
  {
    id: 'm5',
    name: 'Lea Dupont',
    subtitle: 'Accessibility',
    shape: 'hexagon',
    tone: 'warning',
  },
  {
    id: 'm6',
    name: 'Yanis Roux',
    subtitle: 'QA Automation',
    shape: 'puffy',
    tone: 'error',
  },
  {
    id: 'm7',
    name: 'Chloe Girard',
    subtitle: 'Docs & DX',
    shape: 'heart',
    tone: 'primary',
  },
];

const meta = {
  title: 'Organisms/AvatarStack',
  component: AvatarStack,
  parameters: { layout: 'centered' },
  decorators: [
    (Story) => (
      <Box
        className={css({
          position: 'relative',
          minBlockSize: 'md',
          minInlineSize: 'sm',
        })}
      >
        <Story />
      </Box>
    ),
  ],
  args: {
    items: TEAM_MEMBERS,
    maxVisible: 4,
    size: 'md',
    overlap: 'normal',
    shape: 'circle',
  },
} satisfies Meta<typeof AvatarStack>;

export default meta;
type Story = StoryObj<typeof meta>;

export const CompactTeamStack: Story = {};

export const ExpressiveMD3Shapes: Story = {
  args: {
    items: MIXED_SHAPE_MEMBERS,
    maxVisible: 4,
    shape: '7-sided-cookie',
    size: 'md',
    overlap: 'normal',
  },
};

export const HighCountOverflow: Story = {
  args: {
    items: TEAM_MEMBERS.slice(0, 4),
    maxVisible: 4,
    totalCount: 103,
    shape: 'circle',
    size: 'md',
    overlap: 'tight',
  },
};

export const CompactSmallTight: Story = {
  args: {
    items: TEAM_MEMBERS,
    maxVisible: 5,
    size: 'sm',
    overlap: 'tight',
    shape: '4-sided-cookie',
  },
};

export const DefaultOpenOverflowCard: Story = {
  args: {
    items: MIXED_SHAPE_MEMBERS,
    maxVisible: 4,
    shape: '7-sided-cookie',
    defaultOverflowOpen: true,
    cardAlign: 'center',
    locale: 'fr',
  },
};

export const GridOverflowCard: Story = {
  args: {
    items: TEAM_MEMBERS,
    maxVisible: 4,
    shape: '7-sided-cookie',
    defaultOverflowOpen: true,
    cardLayout: 'grid',
    cardAlign: 'center',
  },
};
