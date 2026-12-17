import { afterEach, describe, expect, it, vi } from 'vitest';
import { guardRequiredField } from './dataGuard';

describe('guardRequiredField', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([undefined, null, '', '   ', []])(
    'logs a console error naming component and field for %j, without throwing',
    (value) => {
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
      let result: boolean | undefined;
      expect(() => {
        result = guardRequiredField('HeroCarousel', 'alt', value);
      }).not.toThrow();
      expect(result).toBe(false);
      expect(spy).toHaveBeenCalledTimes(1);
      const message = String(spy.mock.calls[0][0]);
      expect(message).toContain('HeroCarousel');
      expect(message).toContain('alt');
    },
  );

  it('does not log for a present value', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(guardRequiredField('NewsCard', 'title', 'Hello')).toBe(true);
    expect(spy).not.toHaveBeenCalled();
  });
});
