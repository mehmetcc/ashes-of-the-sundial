// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import App from '../src/App';

// Mock Canvas 2D context for jsdom smoke test
HTMLCanvasElement.prototype.getContext = vi.fn(() => ({
  save: vi.fn(),
  restore: vi.fn(),
  scale: vi.fn(),
  translate: vi.fn(),
  rotate: vi.fn(),
  fillRect: vi.fn(),
  strokeRect: vi.fn(),
  clearRect: vi.fn(),
  beginPath: vi.fn(),
  closePath: vi.fn(),
  arc: vi.fn(),
  ellipse: vi.fn(),
  moveTo: vi.fn(),
  lineTo: vi.fn(),
  fill: vi.fn(),
  stroke: vi.fn(),
  fillText: vi.fn(),
  measureText: vi.fn(() => ({ width: 40 })),
  setLineDash: vi.fn(),
  createLinearGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
  createRadialGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
})) as unknown as typeof HTMLCanvasElement.prototype.getContext;

describe('UI Smoke Tests', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders TitleScreen, enters Oakhaven on New Game, and opens PauseMenu tabs without errors', () => {
    render(React.createElement(App));

    expect(screen.getByText('Ashes of the Sundial')).toBeTruthy();
    const newGameBtn = screen.getByText('Begin New Journey');
    fireEvent.click(newGameBtn);

    // Overworld HUD should now show Oakhaven & tracked quest
    expect(screen.getAllByText('Oakhaven').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Chapter I: The Stopped Shadow').length).toBeGreaterThanOrEqual(1);

    // Open Pause Menu tabs
    fireEvent.click(screen.getAllByText('Party [I]')[0]);
    expect(screen.getByText('EQUIPPED SLOTS')).toBeTruthy();

    fireEvent.click(screen.getAllByText('Skill Trees [K]')[0]);
    expect(screen.getByText(/Available Skill Points:/)).toBeTruthy();

    fireEvent.click(screen.getAllByText('Quests [J]')[0]);
    expect(screen.getByText('active Quests')).toBeTruthy();

    fireEvent.click(screen.getAllByText('World Map [M]')[0]);
    expect(screen.getByText('Waystone Fast Travel')).toBeTruthy();

    fireEvent.click(screen.getAllByText('Codex & Bestiary [C]')[0]);
    expect(screen.getByText(/Bestiary \(/)).toBeTruthy();

    fireEvent.click(screen.getAllByText('Save & Settings')[0]);
    expect(screen.getByText('Save & Load Slots')).toBeTruthy();

    fireEvent.click(screen.getByText('Resume [Esc]'));
    expect(screen.getAllByText('Oakhaven').length).toBeGreaterThanOrEqual(1);
  });
});
