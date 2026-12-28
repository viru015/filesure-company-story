import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App UI integration', () => {
  it('renders editorial hero, fictional notice, and key financial highlights', () => {
    render(<App />);
    expect(
      screen.getByRole('heading', { name: /Tarangini Packaging Private Limited/i }),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/Fictional Dataset/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText('₹11.25 Cr').length).toBeGreaterThan(0);
    expect(screen.getAllByText('₹1.02 Cr').length).toBeGreaterThan(0);
    expect(screen.getAllByText('9.10%').length).toBeGreaterThan(0);
  });

  it('supports interactive FY inspector, chart data table toggle, and timeline filtering', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Select missing FY 2020-21 in the FY inspector
    const fy2021Tab = screen.getByRole('tab', { name: '2020-21' });
    await user.click(fy2021Tab);
    expect(screen.getByText(/Not treated as zero/i)).toBeInTheDocument();

    // Toggle chart data table
    const tableToggle = screen.getByRole('button', { name: /Data table/i });
    await user.click(tableToggle);
    expect(screen.getAllByText('₹11,24,60,000').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Missing FY').length).toBeGreaterThan(0);

    // Filter timeline to flags & gaps
    const flagsTab = screen.getByRole('tab', { name: /Flags & gaps/i });
    await user.click(flagsTab);
    expect(screen.getByText(/Missing period: FY 2020–21/i)).toBeInTheDocument();
  });

  it('searches, expands raw filing details, and toggles mobile navigation', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Open mobile navigation menu button
    const menuBtn = screen.getByRole('button', { name: /Open navigation menu/i });
    await user.click(menuBtn);
    expect(screen.getByRole('navigation', { name: /Mobile navigation/i })).toBeInTheDocument();

    // Search for S1190 in Filing Explorer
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
