import { describe, it } from 'vitest';
import fc from 'fast-check';
import { isValidEmail } from './validation';

// Feature: ssasr-react-website, Property 13: Email validation matches the local-part@domain-with-dot shape
// **Validates: Requirements 9.9**

const part = fc.stringMatching(/^[A-Za-z0-9._%+-]{1,12}$/);
const noDot = fc.stringMatching(/^[A-Za-z0-9_%+-]{1,12}$/);
const domainWithDot = fc
  .tuple(part, part)
  .map(([a, b]) => `${a}.${b}`);

describe('Property 13: isValidEmail', () => {
  it('accepts local@left.right with non-empty parts', () => {
    fc.assert(
      fc.property(part, domainWithDot, (local, domain) => isValidEmail(`${local}@${domain}`)),
      { numRuns: 100 },
    );
  });

  it('rejects strings without exactly one @', () => {
    fc.assert(
      fc.property(fc.string(), (s) => {
        fc.pre(s.split('@').length !== 2);
        return !isValidEmail(s);
      }),
      { numRuns: 100 },
    );
  });

  it('rejects empty local part, missing dot, or empty text around the dot', () => {
    fc.assert(
      fc.property(noDot, noDot, (a, b) => {
        return (
          !isValidEmail(`@${a}.${b}`) &&
          !isValidEmail(`${a}@${b}`) &&
          !isValidEmail(`${a}@.${b}`) &&
          !isValidEmail(`${a}@${b}.`) &&
          !isValidEmail(`${a}@`)
        );
      }),
      { numRuns: 100 },
    );
  });

  it('rejects addresses containing whitespace', () => {
    fc.assert(
      fc.property(part, domainWithDot, fc.constantFrom(' ', '\t', '\n'), fc.nat(20), (l, d, ws, pos) => {
        const email = `${l}@${d}`;
        const i = pos % (email.length + 1);
        return !isValidEmail(email.slice(0, i) + ws + email.slice(i));
      }),
      { numRuns: 100 },
    );
  });
});
