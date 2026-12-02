import type { ReactElement } from 'react';
import { M3eButton } from '@m3e/react/button';
import { M3eIcon } from '@m3e/react/icon';
import { Box } from 'styled-system/jsx';
import { DEFAULT_LOCALE } from '../../i18n/locales';
import { resolveA11yString } from '../../i18n/strings';
import { itemGridState } from '../../theme/item-grid-state';

export type LazySentinelProps = {
  readonly onLoadMore: () => void;
  readonly locale?: string;
  readonly ariaLabel?: string;
  readonly marginPx?: number;
  readonly className?: string;
  readonly dataTestId?: string;
};

const rootCls = (c?: string) => (c ? `ig_footer ${c}` : 'ig_footer');
const resolveAria = (p: LazySentinelProps) =>
  p.ariaLabel ??
  resolveA11yString(p.locale ?? DEFAULT_LOCALE, 'itemGridLoadMore');

export function LazySentinel(props: LazySentinelProps): ReactElement {
  const margin = props.marginPx ?? 120;
  return (
    <Box
      className={rootCls(props.className)}
      ref={(node) =>
        itemGridState.observeSentinel(node, props.onLoadMore, margin)
      }
    >
      <M3eButton
        variant="tonal"
        className="ig_more_btn"
        aria-label={resolveAria(props)}
        data-testid={props.dataTestId ?? 'item-grid-load-more'}
        onClick={props.onLoadMore}
      >
        <M3eIcon name="add" aria-hidden="true" />
      </M3eButton>
    </Box>
  );
}
