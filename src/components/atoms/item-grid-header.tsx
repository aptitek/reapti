import type { ReactElement } from 'react';
import { M3eButton } from '@m3e/react/button';
import { M3eIcon } from '@m3e/react/icon';
import { Box } from 'styled-system/jsx';
import { DEFAULT_LOCALE } from '../../i18n/locales';
import { resolveA11yString, type A11yStringKey } from '../../i18n/strings';
import type { ItemGridOrientation } from '../../theme/item-grid-state';

export type ItemGridHeaderProps = {
  readonly title?: string;
  readonly count: number;
  readonly orientation: ItemGridOrientation;
  readonly collapsed: boolean;
  readonly collapsible: boolean;
  readonly allowOrientationToggle: boolean;
  readonly viewportId: string;
  readonly locale?: string;
  readonly onToggleCollapse: () => void;
  readonly onToggleOrientation: () => void;
};

const ORIENT_BTN = {
  horizontal: { k: 'itemGridSwitchVertical', ic: 'view_agenda' },
  vertical: { k: 'itemGridSwitchHorizontal', ic: 'view_week' },
} as const;

const lbl = (locale: string | undefined, k: A11yStringKey): string =>
  resolveA11yString(locale ?? DEFAULT_LOCALE, k);

const renderOrientBtn = (p: ItemGridHeaderProps) => {
  if (!p.allowOrientationToggle) return null;
  const o = ORIENT_BTN[p.orientation];
  return (
    <M3eButton
      variant="tonal"
      className="ig_icon_btn"
      aria-label={lbl(p.locale, o.k)}
      data-testid="item-grid-orientation-toggle"
      onClick={p.onToggleOrientation}
    >
      <M3eIcon name={o.ic} aria-hidden="true" />
    </M3eButton>
  );
};

const COLLAPSE_BTN = {
  true: { k: 'itemGridExpand', exp: 'false' },
  false: { k: 'itemGridCollapse', exp: 'true' },
} as const;

const renderCollapseBtn = (p: ItemGridHeaderProps) => {
  if (!p.collapsible) return null;
  const spec = COLLAPSE_BTN[p.collapsed ? 'true' : 'false'];
  return (
    <M3eButton
      variant="tonal"
      className="ig_icon_btn ig_collapse_btn"
      aria-label={lbl(p.locale, spec.k)}
      aria-expanded={spec.exp}
      aria-controls={p.viewportId}
      data-testid="item-grid-collapse-toggle"
      onClick={p.onToggleCollapse}
    >
      <M3eIcon name="expand_more" className="ig_chevron" aria-hidden="true" />
    </M3eButton>
  );
};

export function ItemGridHeader(props: ItemGridHeaderProps): ReactElement {
  return (
    <Box className="ig_header">
      <Box className="ig_title_group">
        {props.title ? <Box className="ig_title">{props.title}</Box> : null}
        <Box className="ig_count" data-testid="item-grid-count">
          {String(props.count)}
        </Box>
      </Box>
      <Box className="ig_actions">
        {renderOrientBtn(props)}
        {renderCollapseBtn(props)}
      </Box>
    </Box>
  );
}
