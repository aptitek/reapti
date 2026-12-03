import { M3eIcon } from '@m3e/react/icon';
import { M3eIconButton } from '@m3e/react/icon-button';
import type { ReactElement } from 'react';
import { cx } from 'styled-system/css';
import { Box } from 'styled-system/jsx';
import { DEFAULT_LOCALE } from '../../i18n/locales';
import { resolveA11yString } from '../../i18n/strings';
import { runtimeDom } from '../../lib/dom/runtime';

export type LazySentinelProps = {
  readonly onLoadMore: () => void;
  readonly locale?: string;
  readonly ariaLabel?: string;
  readonly marginPx?: number;
  readonly className?: string;
  readonly dataTestId?: string;
};

const resolveAria = (p: LazySentinelProps) =>
  p.ariaLabel ??
  resolveA11yString(p.locale ?? DEFAULT_LOCALE, 'itemGridLoadMore');

export function LazySentinel(props: LazySentinelProps): ReactElement {
  const margin = props.marginPx ?? 120;
  return (
    <Box
      className={cx('ig_footer', props.className)}
      ref={(node) =>
        runtimeDom.observeIntersection(node, props.onLoadMore, {
          rootSelector: '.ig_viewport',
          rootMargin: `${margin}px`,
        })
      }
    >
      <M3eIconButton
        variant="tonal"
        className="ig_more_btn"
        aria-label={resolveAria(props)}
        data-testid={props.dataTestId ?? 'item-grid-load-more'}
        onClick={props.onLoadMore}
      >
        <M3eIcon name="add" aria-hidden="true" />
      </M3eIconButton>
    </Box>
  );
}
