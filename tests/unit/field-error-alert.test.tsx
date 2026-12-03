import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { FieldErrorAlert } from '../../src/components/atoms/field-error-alert.tsx';

describe('FieldErrorAlert Atom', () => {
  it('renders accessible polite alert with error icon and message', () => {
    const html = renderToStaticMarkup(
      <FieldErrorAlert
        id="email-err"
        message="Invalid address"
        className="etf_error"
        dataTestId="email-error"
      />
    );
    expect(html).toContain('id="email-err"');
    expect(html).toContain('role="alert"');
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain('data-testid="email-error"');
    expect(html).toContain('etf_error');
    expect(html).toContain('m3e-icon');
    expect(html).toContain('Invalid address');

    const def = renderToStaticMarkup(<FieldErrorAlert message="Required" />);
    expect(def).toContain('data-testid="field-error-alert"');
  });
});
