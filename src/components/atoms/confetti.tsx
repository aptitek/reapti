import type { ReactElement, ReactNode } from 'react';
import { Box } from 'styled-system/jsx';
import { resolveConfettiString } from '../../i18n/confetti-strings';
import type {
  ConfettiCanvasHost,
  ConfettiGlobalOptions,
  ConfettiOptions,
  ConfettiRefProp,
} from '../../theme/confetti-physics';
import { confettiRuntime } from '../../theme/confetti-runtime';

export interface ConfettiProps {
  readonly id?: string;
  readonly ref?: ConfettiRefProp;
  readonly options?: ConfettiOptions;
  readonly globalOptions?: ConfettiGlobalOptions;
  readonly manualstart?: boolean;
  readonly className?: string;
  readonly ariaLabel?: string;
  readonly locale?: string;
  readonly dataTestId?: string;
  readonly children?: ReactNode;
}

const resolveAriaLabel = (p: Omit<ConfettiProps, 'ref'>): string =>
  p.ariaLabel || resolveConfettiString(p.locale, 'confettiLabel');

const resolveRootClass = (extra?: string): string =>
  extra ? `confetti_root ${extra}` : 'confetti_root';

const renderContent = (children: ReactNode, testId: string): ReactNode =>
  children === undefined || children === null ? null : (
    <Box className="confetti_content" data-testid={`${testId}-content`}>
      {children}
    </Box>
  );

const createCanvasRef =
  (ref: ConfettiRefProp | undefined, props: Omit<ConfettiProps, 'ref'>) =>
  (el: ConfettiCanvasHost | null) =>
    confettiRuntime.mountCanvas(el, {
      ref,
      options: props.options,
      globalOptions: props.globalOptions,
      manualstart: props.manualstart,
    });

export function Confetti({ ref, ...props }: ConfettiProps): ReactElement {
  const testId = props.dataTestId ?? 'confetti-root';
  return (
    <Box
      id={props.id}
      role="region"
      className={resolveRootClass(props.className)}
      aria-label={resolveAriaLabel(props)}
      data-manual={String(Boolean(props.manualstart))}
      data-testid={testId}
    >
      <Box
        as="canvas"
        ref={createCanvasRef(ref, props)}
        className="confetti_canvas"
        aria-hidden="true"
        data-testid={`${testId}-canvas`}
      />
      {renderContent(props.children, testId)}
    </Box>
  );
}
