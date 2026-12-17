import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import VideoPlayer from './VideoPlayer';

describe('VideoPlayer', () => {
  afterEach(() => vi.restoreAllMocks());

  it('renders title and a video with controls and src', () => {
    const { container } = render(<VideoPlayer src="https://example.com/v.mp4" title="Tour" />);
    expect(screen.getByRole('heading', { name: 'Tour' })).toBeTruthy();
    const v = container.querySelector('video')!;
    expect(v.getAttribute('src')).toBe('https://example.com/v.mp4');
    expect(v.hasAttribute('controls')).toBe(true);
  });
  it('logs an error but does not throw for an empty src', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<VideoPlayer src="" title="Tour" />)).not.toThrow();
    expect(spy).toHaveBeenCalled();
  });
});
