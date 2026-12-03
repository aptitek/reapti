import { M3eButton } from '@m3e/react/button';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef } from 'react';
import { cva } from 'styled-system/css';
import { Box } from 'styled-system/jsx';
import { Confetti } from '~/components/atoms/confetti.tsx';
import { resolveConfettiString } from '~/i18n/confetti-strings.ts';
import type { ConfettiRef } from '~/theme/confetti-physics.ts';

const confettiStageRecipe = cva({
  base: {
    inlineSize: 'var(--story-confetti-w, 640px)',
    blockSize: 'var(--story-confetti-h, 380px)',
  },
});

const meta = {
  title: 'Atoms/Confetti',
  component: Confetti,
  parameters: {
    layout: 'centered',
  },
  decorators: [
    (Story) => (
      <Box className={confettiStageRecipe()}>
        <Story />
      </Box>
    ),
  ],
  args: {
    manualstart: false,
    locale: 'en',
    options: {
      particleCount: 60,
      spread: 70,
      origin: { x: 0.5, y: 0.6 },
    },
  },
} satisfies Meta<typeof Confetti>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DefaultThemeBurst: Story = {};

export const StarsCelebration: Story = {
  args: {
    options: {
      particleCount: 45,
      spread: 360,
      startVelocity: 30,
      gravity: 0.4,
      decay: 0.94,
      scalar: 1.4,
      shapes: ['star', 'circle'],
      origin: { x: 0.5, y: 0.5 },
    },
  },
};

export const ManualRefTrigger: Story = {
  render: (args) => {
    const confettiRef = useRef<ConfettiRef>(null);
    const label = resolveConfettiString(args.locale, 'confettiButtonLabel');
    return (
      <Confetti ref={confettiRef} manualstart={true} locale={args.locale}>
        <M3eButton
          variant="filled"
          onClick={() =>
            confettiRef.current?.fire({
              particleCount: 80,
              spread: 85,
              origin: { x: 0.5, y: 0.6 },
            })
          }
        >
          {label}
        </M3eButton>
      </Confetti>
    );
  },
};

export const FrenchLocaleManual: Story = {
  args: {
    manualstart: true,
    locale: 'fr',
  },
};
