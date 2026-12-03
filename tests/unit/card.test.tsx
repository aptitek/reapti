import { renderToStaticMarkup } from 'react-dom/server';
import { surfaceCard } from 'styled-system/recipes';
import { describe, expect, it } from 'vitest';
import { Card } from '../../src/components/atoms/card.tsx';

describe('Card Atom', () => {
  it('renders native M3eCard with surfaceCard recipe and default filled/md props', () => {
    const html = renderToStaticMarkup(<Card>Body content</Card>);
    expect(html).toContain('m3e-card');
    expect(html).toContain('data-variant="filled"');
    expect(html).toContain('data-size="md"');
    expect(html).toContain('data-testid="card"');
    expect(html).toContain('data-testid="card-content"');
    expect(html).toContain('Body content');
    expect(html).not.toContain('data-testid="card-header"');
  });

  it('renders header, actions, footer slots and custom variant/size/aria/testId', () => {
    const html = renderToStaticMarkup(
      <Card
        variant="outlined"
        size="lg"
        orientation="horizontal"
        actionable
        role="region"
        ariaLabel="Course summary"
        header="Title"
        actions="Action"
        footer="Footer"
        className="custom_card"
        dataTestId="course-card"
      >
        Details
      </Card>
    );
    expect(html).toContain('data-variant="outlined"');
    expect(html).toContain('data-size="lg"');
    expect(html).toContain(surfaceCard({ size: 'lg' }));
    expect(html).not.toContain(surfaceCard({ size: 'md' }));
    const smHtml = renderToStaticMarkup(<Card size="sm">Small</Card>);
    expect(smHtml).toContain(surfaceCard({ size: 'sm' }));
    expect(smHtml).not.toContain(surfaceCard({}));
    expect(html).toContain('aria-label="Course summary"');
    expect(html).toContain('custom_card');
    expect(html).toContain('data-testid="course-card-header"');
    expect(html).toContain('data-testid="course-card-content"');
    expect(html).toContain('data-testid="course-card-actions"');
    expect(html).toContain('data-testid="course-card-footer"');
  });
});
