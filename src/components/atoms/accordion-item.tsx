import { M3eIcon } from '@m3e/react/icon';
import { createElement, type ReactElement, type ReactNode } from 'react';
import { Box } from 'styled-system/jsx';
import type {
  AccordionItemData,
  AccordionItemPosition,
  AccordionKeyEvent,
} from '../../theme/accordion-state';

export type AccordionItemProps = {
  readonly item: AccordionItemData;
  readonly expanded: boolean;
  readonly position: AccordionItemPosition;
  readonly triggerId: string;
  readonly panelId: string;
  readonly testId: string;
  readonly onToggle: (id: string) => void;
  readonly onKeyDown: (event: AccordionKeyEvent) => void;
};

function renderLeadingIcon(icon?: string | ReactNode): ReactElement | null {
  if (!icon) return null;
  if (typeof icon === 'string') {
    return (
      <M3eIcon
        name={icon}
        className="accordion_leading_icon"
        aria-hidden="true"
        data-icon={icon}
      />
    );
  }
  return (
    <Box className="accordion_leading_icon" aria-hidden="true">
      {icon}
    </Box>
  );
}

function renderHeadingContent(item: AccordionItemData): ReactElement {
  return (
    <Box className="accordion_heading_content">
      {renderLeadingIcon(item.icon)}
      <Box className="accordion_title_stack">
        <Box className="accordion_title">{item.title}</Box>
        {item.subtitle ? (
          <Box className="accordion_subtitle">{item.subtitle}</Box>
        ) : null}
      </Box>
    </Box>
  );
}

function renderTrigger(props: AccordionItemProps): ReactElement {
  return (
    <Box as="h3" className="accordion_header">
      {createElement(
        'button',
        {
          type: 'button',
          id: props.triggerId,
          className: 'accordion_button',
          'aria-expanded': props.expanded,
          'aria-controls': props.panelId,
          disabled: Boolean(props.item.disabled),
          'data-testid': `${props.testId}-trigger`,
          onClick: () => props.onToggle(props.item.id),
          onKeyDown: props.onKeyDown,
        },
        renderHeadingContent(props.item),
        <M3eIcon
          name="expand_more"
          className="accordion_chevron"
          aria-hidden="true"
        />
      )}
    </Box>
  );
}

function renderCollapsePanel(props: AccordionItemProps): ReactElement {
  return (
    <Box
      id={props.panelId}
      className="accordion_collapse"
      role="region"
      aria-labelledby={props.triggerId}
      aria-hidden={!props.expanded}
      data-testid={`${props.testId}-panel`}
    >
      <Box className="accordion_collapse_inner">
        <Box className="accordion_body" data-testid={`${props.testId}-body`}>
          {props.item.content}
        </Box>
      </Box>
    </Box>
  );
}

export function AccordionItem(props: AccordionItemProps): ReactElement {
  return (
    <Box
      className="accordion_item"
      data-expanded={String(props.expanded)}
      data-position={props.position}
      data-disabled={String(Boolean(props.item.disabled))}
      data-item-id={props.item.id}
      data-testid={props.testId}
    >
      {renderTrigger(props)}
      {renderCollapsePanel(props)}
    </Box>
  );
}
