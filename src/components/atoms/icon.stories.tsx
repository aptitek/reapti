import type { Meta, StoryObj } from '@storybook/react-vite';
import { cva } from 'styled-system/css';
import { Box } from 'styled-system/jsx';
import { Icon } from '~/components/atoms/icon.tsx';
import {
  dockerIcon,
  gitIcon,
  githubIcon,
  gitlabIcon,
  javascriptIcon,
  kubernetesIcon,
  linuxIcon,
  nodejsIcon,
  pythonIcon,
  reactIcon,
  rustIcon,
  typescriptIcon,
} from '~/theme/brand-icon-paths.ts';

const BRAND_GALLERY = [
  { id: 'docker', path: dockerIcon },
  { id: 'python', path: pythonIcon },
  { id: 'github', path: githubIcon },
  { id: 'gitlab', path: gitlabIcon },
  { id: 'git', path: gitIcon },
  { id: 'linux', path: linuxIcon },
  { id: 'typescript', path: typescriptIcon },
  { id: 'javascript', path: javascriptIcon },
  { id: 'rust', path: rustIcon },
  { id: 'nodejs', path: nodejsIcon },
  { id: 'react', path: reactIcon },
  { id: 'kubernetes', path: kubernetesIcon },
] as const;

const meta = {
  title: 'Atoms/Icon',
  component: Icon,
  parameters: { layout: 'centered' },
  args: {
    path: dockerIcon,
    variant: 'outlined',
    filled: false,
    weight: 400,
    grade: 'medium',
    opticalSize: 32,
  },
} satisfies Meta<typeof Icon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DockerOutlined: Story = {
  args: { path: dockerIcon, name: 'docker', ariaLabel: 'Docker' },
};

export const PythonFilled: Story = {
  args: { path: pythonIcon, name: 'python', filled: true, ariaLabel: 'Python' },
};

export const GitHubHeavyRounded: Story = {
  args: {
    path: githubIcon,
    name: 'github',
    variant: 'rounded',
    weight: 600,
    grade: 'high',
    opticalSize: 40,
    ariaLabel: 'GitHub',
  },
};

export const MaterialSymbolFallback: Story = {
  args: {
    path: undefined,
    name: 'terminal',
    filled: true,
    ariaLabel: 'Terminal',
  },
};

const galleryRecipe = cva({
  base: {
    display: 'flex',
    gap: '4',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
});

export const AllBrandIconsGallery: Story = {
  render: (args) => (
    <Box className={galleryRecipe()}>
      {BRAND_GALLERY.map((item) => (
        <Icon
          key={item.id}
          name={item.id}
          path={item.path}
          variant={args.variant}
          filled={args.filled}
          weight={args.weight}
          grade={args.grade}
          opticalSize={args.opticalSize}
          ariaLabel={item.id}
        />
      ))}
    </Box>
  ),
};
