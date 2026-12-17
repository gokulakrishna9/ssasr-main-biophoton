import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import FeedbackForm from './FeedbackForm';

describe('FeedbackForm structure', () => {
  it('renders the four fields', () => {
    render(<FeedbackForm onSubmit={vi.fn().mockResolvedValue(undefined)} />);
    expect(screen.getByRole('textbox', { name: /^name/i })).toBeTruthy();
    expect(screen.getByRole('textbox', { name: /^email/i })).toBeTruthy();
    expect(screen.getByRole('textbox', { name: /^subject/i })).toBeTruthy();
    expect(screen.getByRole('textbox', { name: /^message/i })).toBeTruthy();
  });

  it('marks name, email, and message as required but not subject', () => {
    render(<FeedbackForm onSubmit={vi.fn().mockResolvedValue(undefined)} />);
    expect((screen.getByRole('textbox', { name: /^name/i }) as HTMLInputElement).required).toBe(true);
    expect((screen.getByRole('textbox', { name: /^email/i }) as HTMLInputElement).required).toBe(true);
    expect((screen.getByRole('textbox', { name: /^message/i }) as HTMLTextAreaElement).required).toBe(true);
    expect((screen.getByRole('textbox', { name: /^subject/i }) as HTMLInputElement).required).toBe(false);
  });

  it('renders a submit button', () => {
    render(<FeedbackForm onSubmit={vi.fn().mockResolvedValue(undefined)} />);
    expect(screen.getByRole('button', { name: /submit/i })).toBeTruthy();
  });
});
