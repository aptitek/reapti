import type { ReactElement, ReactNode } from 'react';
import { cx } from 'styled-system/css';
import { Box } from 'styled-system/jsx';
import { blackhole } from 'styled-system/recipes';
import { resolveA11yString } from '../../i18n/strings.ts';
import { blackholeRuntime } from '../../lib/graphics/blackhole-runtime.ts';
import { blackholeSimulation } from '../../lib/graphics/blackhole-simulation.ts';

export interface BlackHoleProps {
  readonly disableAnimation?: boolean;
  readonly seed?: number;
  readonly children?: ReactNode;
  readonly ariaLabel?: string;
  readonly locale?: string;
  readonly id?: string;
  readonly className?: string;
  readonly dataTestId?: string;
}

type BlackHoleElement = ReactElement<{
  readonly ref?: (el: HTMLElement | null) => void;
}>;

const resolveAriaLabel = (props: BlackHoleProps): string =>
  props.ariaLabel || resolveA11yString(props.locale, 'blackholeLabel');

const resolveTestId = (props: BlackHoleProps): string =>
  props.dataTestId ?? 'blackhole';

function renderCanvas(className: string, testId: string): ReactNode {
  return (
    <Box
      as="canvas"
      ref={blackholeRuntime.mountCanvas}
      className={className}
      aria-hidden="true"
      data-testid={`${testId}-canvas`}
    />
  );
}

function renderContent(
  children: ReactNode,
  className: string,
  testId: string
): ReactNode {
  if (children === undefined || children === null) return null;
  return (
    <Box className={className} data-testid={`${testId}-content`}>
      {children}
    </Box>
  );
}

export function BlackHole(props: BlackHoleProps): BlackHoleElement {
  const cfg = blackholeSimulation.resolveBlackholeConfig(props);
  const classes = blackhole();
  const testId = resolveTestId(props);
  return (
    <Box
      ref={(el) => blackholeRuntime.syncRoot(el, cfg)}
      id={props.id}
      role="region"
      aria-label={resolveAriaLabel(props)}
      className={cx(classes.root, props.className)}
      data-blackhole="true"
      data-animated={String(!cfg.disableAnimation)}
      data-testid={testId}
    >
      {renderCanvas(classes.canvas, testId)}
      {renderContent(props.children, classes.content, testId)}
    </Box>
  );
}
