import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent, waitFor } from '@testing-library/react';
import fc from 'fast-check';
import FeedbackForm from './FeedbackForm';

// Feature: ssasr-react-website, Property 9: Successful submission clears the form
// **Validates: Requirements 7.6**

const CHARS = 'abcXYZ019 .,!?-_\'"@#';
const text = fc
  .array(fc.constantFrom(...CHARS.split('')), { maxLength: 30 })
  .map((c) => c.join(''));
const nonBlank = fc
  .tuple(fc.constantFrom('a', 'Z', '7', 'x'), text)
  .map(([h, t]) => h + t);
const part = fc
  .array(fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz0123456789._-'.split('')), {
    minLength: 1,
    maxLength: 10,
  })
  .map((c) => c.join(''));
const email = fc.tuple(part, part, part).map(([l, d, t]) => `${l}@${d}.${t}`);

describe('FeedbackForm successful submission', () => {
  it('Property 9: clears all fields and shows a confirmation when onSubmit resolves', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({ name: nonBlank, email, subject: text, message: nonBlank }),
        async (values) => {
          const onSubmit = vi.fn().mockResolvedValue(undefined);
          const { container, unmount } = render(<FeedbackForm onSubmit={onSubmit} />);
          try {
            const keys = ['name', 'email', 'subject', 'message'] as const;
            for (const key of keys) {
              const el = container.querySelector(`[name="${key}"]`)!;
              fireEvent.change(el, { target: { value: values[key] } });
            }
            fireEvent.submit(container.querySelector('form')!);
            await waitFor(() =>
              expect(container.querySelector('.MuiAlert-standardSuccess')).not.toBeNull(),
            );
            for (const key of keys) {
              const el = container.querySelector(`[name="${key}"]`) as HTMLInputElement;
              expect(el.value).toBe('');
            }
            expect(container.querySelector('[role="alert"]')).not.toBeNull();
          } finally {
            unmount();
          }
        },
      ),
      { numRuns: 100 },
    );
  }, 60000);
});
