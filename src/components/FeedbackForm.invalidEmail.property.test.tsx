import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import fc from 'fast-check';
import FeedbackForm from './FeedbackForm';
import { isValidEmail } from '../utils/validation';

// Feature: ssasr-react-website, Property 7: Invalid email values are rejected
// **Validates: Requirements 7.4**

afterEach(cleanup);

const word = fc.stringMatching(/^[A-Za-z0-9]{1,8}$/);
const nonBlank = fc.stringMatching(/^[A-Za-z0-9][A-Za-z0-9 ]{0,15}$/);

// Strings without line breaks (an <input type="email"> strips them), non-blank after trimming,
// and not of the valid shape.
const arbitraryInvalid = fc
  .string({ maxLength: 30 })
  .filter((s) => !/[\r\n]/.test(s) && s.trim() !== '' && !isValidEmail(s));

// Mutations of a valid address that break its shape.
const mutatedInvalid = fc
  .tuple(word, word, word, fc.constantFrom('noAt', 'noDot', 'emptyLocal', 'dotEdge', 'twoAt', 'space'))
  .map(([l, d, t, kind]) => {
    switch (kind) {
      case 'noAt':
        return `${l}${d}.${t}`;
      case 'noDot':
        return `${l}@${d}`;
      case 'emptyLocal':
        return `@${d}.${t}`;
      case 'dotEdge':
        return `${l}@${d}.`;
      case 'twoAt':
        return `${l}@${d}@${t}.com`;
      default:
        return `${l} x@${d}.${t}`;
    }
  });

describe('Property 7: FeedbackForm rejects invalid email', () => {
  it('shows an invalid-email message and does not call onSubmit', () => {
    fc.assert(
      fc.property(
        fc.oneof(arbitraryInvalid, mutatedInvalid),
        nonBlank,
        nonBlank,
        (email, name, message) => {
          const onSubmit = vi.fn().mockResolvedValue(undefined);
          const { container, unmount } = render(<FeedbackForm onSubmit={onSubmit} />);

          fireEvent.change(container.querySelector('input[name="name"]')!, { target: { value: name } });
          fireEvent.change(container.querySelector('input[name="email"]')!, { target: { value: email } });
          fireEvent.change(container.querySelector('textarea[name="message"]')!, { target: { value: message } });
          fireEvent.submit(screen.getByRole('form', { name: 'Feedback form' }));

          expect(screen.getByText('Please enter a valid email address')).toBeTruthy();
          expect(onSubmit).not.toHaveBeenCalled();
          unmount();
        },
      ),
      { numRuns: 100 },
    );
  });
});
