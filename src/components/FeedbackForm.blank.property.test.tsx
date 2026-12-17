import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import fc from 'fast-check';
import FeedbackForm from './FeedbackForm';

// Feature: ssasr-react-website, Property 6: Blank required fields are rejected
// **Validates: Requirements 7.3**

const blank = fc.array(fc.constantFrom('', ' ', '\t', '  ', '\n'), { maxLength: 4 }).map((p) => p.join(''));
const anyText = fc.oneof(blank, fc.string({ maxLength: 30 }), fc.emailAddress());

describe('FeedbackForm blank required fields', () => {
  it('Property 6: shows an error beside each blank required field and does not call onSubmit', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          name: anyText,
          email: anyText,
          subject: anyText,
          message: anyText,
        }),
        fc.record({ name: fc.boolean(), email: fc.boolean(), message: fc.boolean() }).filter(
          (b) => b.name || b.email || b.message,
        ),
        blank,
        async (base, blankFlags, blankValue) => {
          const values = {
            ...base,
            name: blankFlags.name ? blankValue : base.name,
            email: blankFlags.email ? blankValue : base.email,
            message: blankFlags.message ? blankValue : base.message,
          };
          const onSubmit = vi.fn().mockResolvedValue(undefined);
          const { container } = render(<FeedbackForm onSubmit={onSubmit} />);
          try {
            const set = (label: string, v: string) =>
              fireEvent.change(container.querySelector(`[name="${label}"]`)!, { target: { value: v } });
            set('name', values.name);
            set('email', values.email);
            set('subject', values.subject);
            set('message', values.message);
            fireEvent.submit(screen.getByRole('form', { name: 'Feedback form' }));

            for (const field of ['name', 'email', 'message'] as const) {
              if (blankFlags[field]) {
                const input = container.querySelector(`[name="${field}"]`)!;
                expect(input.getAttribute('aria-invalid')).toBe('true');
                const helperId = input.getAttribute('aria-describedby');
                expect(helperId).toBeTruthy();
                expect(document.getElementById(helperId!)?.textContent?.trim()).toBeTruthy();
              }
            }
            expect(onSubmit).not.toHaveBeenCalled();
          } finally {
            cleanup();
          }
        },
      ),
      { numRuns: 100 },
    );
  }, 60000);
});
