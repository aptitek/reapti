import { renderToStaticMarkup } from 'react-dom/server';
import { cardPlaceholder } from 'styled-system/recipes';
import { describe, expect, it } from 'vitest';
import { CardPlaceholder } from '../../src/components/atoms/card-placeholder.tsx';

describe('CardPlaceholder Atom', () => {
  it('renders idle dashed placeholder by default and supports status variants and labels', () => {
    const empty = renderToStaticMarkup(<CardPlaceholder />);
    expect(empty).toContain('role="status"');
    expect(empty).toContain('data-status="idle"');
    expect(empty).toContain('data-testid="card-placeholder"');

    const valid = renderToStaticMarkup(
      <CardPlaceholder
        status="valid"
        label="Drop here"
        ariaLabel="Valid slot"
        className="slot_extra"
        dataTestId="drop-slot"
      />
    );
    expect(valid).toContain('data-status="valid"');
    expect(valid).toContain(cardPlaceholder({ status: 'valid' }).root);
    expect(valid).not.toContain(cardPlaceholder({ status: 'idle' }).root);
    expect(valid).toContain('aria-label="Valid slot"');
    expect(valid).toContain('slot_extra');
    expect(valid).toContain('Drop here');
    expect(valid).toContain('data-testid="drop-slot"');
  });
});
