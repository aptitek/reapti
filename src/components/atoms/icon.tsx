import { M3eIcon } from '@m3e/react/icon';
import type { ReactElement } from 'react';
import { cx } from 'styled-system/css';
import { Box } from 'styled-system/jsx';
import { icon } from 'styled-system/recipes';
import {
  brandIconRuntime,
  type IconGrade,
  type IconHost,
  type IconProps,
  type IconVariant,
  type IconWeight,
} from '../../theme/brand-icons';

export type { IconGrade, IconHost, IconProps, IconVariant, IconWeight };

type IconElement = ReactElement<{
  readonly ref?: (el: IconHost | null) => void;
}>;

const resolveTestId = (props: IconProps): string => props.dataTestId ?? 'icon';

const resolveAriaHidden = (ariaLabel?: string): 'true' | undefined =>
  ariaLabel ? undefined : 'true';

const resolveRole = (ariaLabel?: string): 'img' | undefined =>
  ariaLabel ? 'img' : undefined;

const renderSvgIcon = (props: IconProps): IconElement => {
  const styles = icon();
  const variant = props.variant ?? 'outlined';
  return (
    <Box
      ref={(el) => brandIconRuntime.syncBrandIconHost(el, props)}
      id={props.id}
      role={resolveRole(props.ariaLabel)}
      aria-label={props.ariaLabel}
      aria-hidden={resolveAriaHidden(props.ariaLabel)}
      className={cx(styles.root, props.className)}
      data-icon-source="mdi"
      data-icon={props.name}
      data-variant={variant}
      data-filled={String(Boolean(props.filled))}
      data-testid={resolveTestId(props)}
    />
  );
};

const resolveName = (props: IconProps): string => props.name ?? '';

const renderMaterialIcon = (props: IconProps): ReactElement => (
  <M3eIcon
    id={props.id}
    name={resolveName(props)}
    variant={brandIconRuntime.resolveVariant(props.variant)}
    filled={Boolean(props.filled)}
    weight={brandIconRuntime.resolveWeight(props.weight)}
    grade={brandIconRuntime.resolveGrade(props.grade)}
    opticalSize={brandIconRuntime.clampOpticalSize(props.opticalSize)}
    aria-label={props.ariaLabel}
    aria-hidden={resolveAriaHidden(props.ariaLabel)}
    className={props.className}
    data-icon-source="m3e"
    data-icon={props.name}
    data-testid={resolveTestId(props)}
  />
);

export function Icon(props: IconProps): ReactElement {
  return brandIconRuntime.resolveIconPath(props)
    ? renderSvgIcon(props)
    : renderMaterialIcon(props);
}
