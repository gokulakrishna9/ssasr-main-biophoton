import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent, waitFor } from '@testing-library/react';
import fc from 'fast-check';
import FeedbackForm from './FeedbackForm';

// Feature: ssasr-react-website, Property 10: Failed submission preserves entered values
// **Validates: Requirements 7.7**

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

describe('FeedbackForm failed submission', () => {
  it('Property 10: keeps entered values and shows an error when onSubmit rejects', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({ name: nonBlank, email, subject: text, message: nonBlank }),
        async (values) => {
          const onSubmit = vi.fn().mockRejectedValue(new Error('network'));
          const { container, unmount } = render(<FeedbackForm onSubmit={onSubmit} />);
          try {
            for (const key of ['name', 'email', 'subject', 'message'] as const) {
              const el = container.querySelector(`[name="${key}"]`)!;
              fireEvent.change(el, { target: { value: values[key] } });
            }
            fireEvent.submit(container.querySelector('form')!);
            await waitFor(() =>
              expect(container.querySelector('[role="alert"]')).not.toBeNull(),
            );
            expect(onSubmit).toHaveBeenCalledTimes(1);
            expect(container.querySelector('.MuiAlert-standardError')).not.toBeNull();
            for (const key of ['name', 'email', 'subject', 'message'] as const) {
              const el = container.querySelector(`[name="${key}"]`) as HTMLInputElement;
              expect(el.value).toBe(values[key]);
            }
          } finally {
            unmount();
          }
        },
      ),
      { numRuns: 100 },
    );
  }, 60000);
});
