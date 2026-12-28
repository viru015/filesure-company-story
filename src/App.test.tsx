import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App UI integration', () => {
  it('renders company overview, fictional notice, and key financial highlights', () => {
    render(<App />);
    expect(
      screen.getByRole('heading', { name: /Tarangini Packaging Private Limited/i }),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/Fictional Dataset/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText('₹11.25 Cr').length).toBeGreaterThan(0);
    expect(screen.getAllByText('₹1.02 Cr').length).toBeGreaterThan(0);
    expect(screen.getAllByText('9.10%').length).toBeGreaterThan(0);
  });

  it('toggles chart data table and filters timeline events', async () => {
    const user = userEvent.setup();
    render(<App />);

    const tableToggle = screen.getByRole('button', { name: /Data table/i });
    await user.click(tableToggle);
    expect(screen.getByText('₹11,24,60,000')).toBeInTheDocument();
    expect(screen.getAllByText('Missing FY').length).toBeGreaterThan(0);

    const flagsTab = screen.getByRole('tab', { name: /Flags & gaps/i });
    await user.click(flagsTab);
    expect(screen.getByText(/Missing period: FY 2020–21/i)).toBeInTheDocument();
  });

  it('searches and filters the filing register', async () => {
    const user = userEvent.setup();
    render(<App />);

    const search = screen.getByLabelText(/Search filings/i);
    await user.type(search, 'S1190');
    expect(screen.getAllByText('S1190').length).toBeGreaterThan(0);
    expect(screen.queryByText('S1001')).not.toBeInTheDocument();
  });

  it('renders graceful error and empty states', () => {
    const { rerender } = render(<App dataset="{invalid" />);
    expect(screen.getByRole('alert')).toHaveTextContent(/Unable to process/i);

    rerender(<App dataset={{ company: 'Empty Co', filings: [] }} />);
    expect(screen.getByText(/No filings are present/i)).toBeInTheDocument();
  });
});
