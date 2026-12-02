import type { ReactElement } from 'react';
import { M3eIcon } from '@m3e/react/icon';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  HoldButton,
  type HoldButtonBorderWidth,
  type HoldButtonHost,
} from '../../src/components/atoms/hold-button.tsx';

interface HoldElementProps {
  readonly ref?: (host: HoldButtonHost | null) => void;
  readonly variant?: string;
  readonly size?: string;
  readonly lowered?: boolean;
  readonly extended?: boolean;
  readonly children?: readonly ReactElement[];
  readonly onPointerDown?: (ev: {
    button?: number;
    currentTarget?: HoldButtonHost;
  }) => void;
  readonly onPointerUp?: (ev: { currentTarget?: HoldButtonHost }) => void;
  readonly onPointerLeave?: (ev: { currentTarget?: HoldButtonHost }) => void;
  readonly onPointerCancel?: (ev: { currentTarget?: HoldButtonHost }) => void;
  readonly onKeyDown?: (ev: {
    key: string;
    currentTarget?: HoldButtonHost;
  }) => void;
  readonly onKeyUp?: (ev: {
    key: string;
    currentTarget?: HoldButtonHost;
  }) => void;
}

const getProps = (el: ReactElement): HoldElementProps =>
  el.props as HoldElementProps;

function createMockHoldHost(): {
  readonly host: HoldButtonHost;
  readonly getVars: () => Readonly<Record<string, string>>;
  readonly getAttr: (name: string) => string | null;
} {
  const vars: Record<string, string> = {};
  const attrs = new Map<string, string>([
    ['data-shape', 'rounded'],
    ['data-holding', 'false'],
  ]);
  return {
    host: {
      shadowRoot: null,
      updateComplete: Promise.resolve(true),
      style: {
        setProperty: (k: string, v: string) => {
          vars[k] = v;
        },
      },
      getAttribute: (name: string) => attrs.get(name) ?? null,
      setAttribute: (name: string, value: string) => {
        attrs.set(name, value);
      },
    },
    getVars: () => vars,
    getAttr: (name: string) => attrs.get(name) ?? null,
  };
}

function readBorderWidthVar(borderWidth?: HoldButtonBorderWidth): string {
  const el = HoldButton({ borderWidth });
  const mock = createMockHoldHost();
  getProps(el).ref?.(mock.host);
  return mock.getVars()['--hold-border-width'];
}

describe('HoldButton Atom (Radial Cone Border & Expressive M3 Shapes)', () => {
  it('resolves borderWidth presets and clamps numeric border widths to >= 0', () => {
    expect(readBorderWidthVar()).toBe('3px');
    expect(readBorderWidthVar('none')).toBe('0px');
    expect(readBorderWidthVar('thin')).toBe('1px');
    expect(readBorderWidthVar('medium')).toBe('2px');
    expect(readBorderWidthVar('thick')).toBe('3px');
    expect(readBorderWidthVar('heavy')).toBe('4px');
    expect(readBorderWidthVar(6)).toBe('6px');
    expect(readBorderWidthVar(0)).toBe('0px');
    expect(readBorderWidthVar(-4)).toBe('0px');
  });

  it('renders M3eButton directly with resolved M3 shape aliases and morphs targetShape on hold', () => {
    const defaultHtml = renderToStaticMarkup(<HoldButton />);
    expect(defaultHtml).toContain('m3e-button');
    expect(defaultHtml).toContain('class="hold_button"');
    expect(defaultHtml).toContain('data-mode="button"');
    expect(defaultHtml).toContain('data-shape="rounded"');
    expect(defaultHtml).toContain('data-holding="false"');
    expect(defaultHtml).toContain('data-disabled="false"');
    expect(defaultHtml).toContain('data-testid="me3-hold-button"');
    expect(defaultHtml).toContain('aria-label="Hold to confirm action"');
    expect(defaultHtml).toContain('>Hold to confirm action<');
    expect(defaultHtml).not.toContain('hold-button-icon');
    expect(defaultHtml).not.toContain('hold-button-trailing-icon');
    expect(defaultHtml).not.toContain('<svg');

    expect(
      renderToStaticMarkup(<HoldButton shape="4-leaf-clover" />)
    ).toContain('data-shape="4-leaf-clover"');
    expect(renderToStaticMarkup(<HoldButton shape="sunny" />)).toContain(
      'data-shape="sunny"'
    );

    const morphProps = getProps(
      HoldButton({
        shape: '4-sided-cookie',
        targetShape: '4-leaf-clover',
      })
    );
    const morphMock = createMockHoldHost();
    morphProps.onPointerDown?.({ button: 0, currentTarget: morphMock.host });
    expect(morphMock.getAttr('data-shape')).toBe('4-leaf-clover');
    morphProps.onPointerUp?.({ currentTarget: morphMock.host });
    expect(morphMock.getAttr('data-shape')).toBe('4-sided-cookie');

    const customFrHtml = renderToStaticMarkup(
      <HoldButton
        id="confirm-delete"
        variant="outlined"
        size="large"
        shape="square"
        disabled={true}
        locale="fr"
        icon="touch_app"
        trailingIcon="check"
        dataTestId="fr-hold-btn"
      />
    );
    expect(customFrHtml).toContain('id="confirm-delete"');
    expect(customFrHtml).toContain('data-shape="square"');
    expect(customFrHtml).toContain('data-disabled="true"');
    expect(customFrHtml).toContain('data-testid="fr-hold-btn"');
    expect(customFrHtml).toContain(
      'aria-label="Maintenir pour valider cette opération"'
    );
    expect(customFrHtml).toContain('>Maintenir pour valider cette opération<');
    expect(customFrHtml).toContain('slot="icon"');
    expect(customFrHtml).toContain('data-testid="hold-button-icon"');
    expect(customFrHtml).toContain('<m3e-icon');
    expect(customFrHtml).toContain('slot="trailing-icon"');
    expect(customFrHtml).toContain('data-testid="hold-button-trailing-icon"');
    expect(customFrHtml.match(/<m3e-icon/g)).toHaveLength(2);

    const customNodeHtml = renderToStaticMarkup(
      <HoldButton
        ariaLabel="Custom Hold"
        icon={<M3eIcon name="lock" data-custom="start-lock" />}
        trailingIcon={<M3eIcon name="done" data-custom="end-done" />}
      >
        <span>Custom Child Text</span>
      </HoldButton>
    );
    expect(customNodeHtml).toContain('aria-label="Custom Hold"');
    expect(customNodeHtml).toContain('<span>Custom Child Text</span>');
    expect(customNodeHtml).toContain('data-custom="start-lock"');
    expect(customNodeHtml).toContain('data-custom="end-done"');
  });

  it('supports FloatingActionButton (fab) mode with M3eFab styling, sizes, variants, extended label, and hold behavior', () => {
    const fabHtml = renderToStaticMarkup(
      <HoldButton
        id="fab-hold"
        mode="fab"
        fabVariant="secondary"
        size="extra-small"
        lowered
        shape="7-sided-cookie"
        icon="edit_square"
        ariaLabel="Hold FAB"
        dataTestId="fab-hold-tid"
      />
    );
    expect(fabHtml).toContain('<m3e-fab');
    expect(fabHtml).toContain('id="fab-hold"');
    expect(fabHtml).toContain('class="hold_button"');
    expect(fabHtml).toContain('data-mode="fab"');
    expect(fabHtml).toContain('data-shape="7-sided-cookie"');
    expect(fabHtml).toContain('data-holding="false"');
    expect(fabHtml).toContain('data-disabled="false"');
    expect(fabHtml).toContain('data-testid="fab-hold-tid"');
    expect(fabHtml).toContain('aria-label="Hold FAB"');
    expect(fabHtml).toContain('<m3e-icon');
    expect(fabHtml).not.toContain('slot="label"');

    const extendedFabHtml = renderToStaticMarkup(
      <HoldButton mode="fab" size="extra-large" extended disabled locale="fr" />
    );
    expect(extendedFabHtml).toContain('<m3e-fab');
    expect(extendedFabHtml).toContain('data-mode="fab"');
    expect(extendedFabHtml).toContain('data-disabled="true"');
    expect(extendedFabHtml).toContain('data-testid="me3-hold-button"');
    expect(extendedFabHtml).toContain('slot="label"');
    expect(extendedFabHtml).toContain(
      '>Maintenir pour valider cette opération<'
    );

    const fabProps = getProps(
      HoldButton({
        mode: 'fab',
        shape: 'rounded',
        targetShape: 'sunny',
        extended: true,
        children: 'Reset now',
      })
    );
    expect(fabProps.variant).toBe('primary-container');
    expect(fabProps.size).toBe('medium');
    expect(fabProps.lowered).toBe(false);
    expect(fabProps.extended).toBe(true);
    expect(
      (fabProps.children?.[0]?.props as { readonly name?: string }).name
    ).toBe('touch_app');

    const customIconFab = getProps(
      HoldButton({ mode: 'fab', icon: 'edit_square' })
    );
    expect(
      (customIconFab.children?.[0]?.props as { readonly name?: string }).name
    ).toBe('edit_square');
  });

  it('handles pointer and keyboard hold interactions in fab mode', () => {
    const props = getProps(
      HoldButton({
        mode: 'fab',
        shape: 'rounded',
        targetShape: 'sunny',
      })
    );
    const mock = createMockHoldHost();
    const call = <T,>(fn: ((ev: T) => void) | undefined, arg: T) => fn?.(arg);
    call(props.ref, mock.host);
    call(props.onPointerDown, { button: 0, currentTarget: mock.host });
    expect(mock.getAttr('data-shape')).toBe('sunny');
    expect(mock.getAttr('data-holding')).toBe('true');
    call(props.onPointerLeave, { currentTarget: mock.host });
    expect(mock.getAttr('data-holding')).toBe('false');
    call(props.onPointerDown, { button: 0, currentTarget: mock.host });
    call(props.onPointerCancel, { currentTarget: mock.host });
    expect(mock.getAttr('data-holding')).toBe('false');
    call(props.onKeyDown, { key: 'Enter', currentTarget: mock.host });
    expect(mock.getAttr('data-holding')).toBe('true');
    call(props.onKeyUp, { key: 'Enter', currentTarget: mock.host });
    expect(mock.getAttr('data-holding')).toBe('false');
    call(props.onPointerDown, { button: 0, currentTarget: mock.host });
    call(props.onPointerUp, { currentTarget: mock.host });
    expect(mock.getAttr('data-shape')).toBe('rounded');
  });
});
