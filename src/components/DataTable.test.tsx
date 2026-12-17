import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import DataTable from './DataTable';

describe('DataTable', () => {
  it('renders column headers and rows', () => {
    render(<DataTable columns={['Name', 'Role']} rows={[['A', 'X'], ['B', 'Y']]} />);
    expect(screen.getAllByRole('columnheader')).toHaveLength(2);
    expect(screen.getAllByRole('row')).toHaveLength(3);
    expect(screen.getByText('B')).toBeTruthy();
  });
  it('wraps the table in a Card', () => {
    render(<DataTable columns={['Name']} rows={[['A']]} />);
    const container = screen.getByRole('table').closest('.MuiTableContainer-root');
    expect(container?.classList.contains('MuiCard-root')).toBe(true);
  });

  it('has no Card surface when framed is false', () => {
    render(<DataTable framed={false} columns={['Name']} rows={[['A']]} />);
    const container = screen.getByRole('table').closest('.MuiTableContainer-root');
    expect(container?.classList.contains('MuiCard-root')).toBe(false);
    expect(container?.tagName).toBe('DIV');
    expect(screen.getByText('A')).toBeTruthy();
  });

  it('renders without error for empty columns and rows', () => {
    render(<DataTable columns={[]} rows={[]} />);
    expect(screen.getByRole('table')).toBeTruthy();
  });
});
