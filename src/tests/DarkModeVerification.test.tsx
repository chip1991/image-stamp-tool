
/**
 * @vitest-environment jsdom
 */
import { render } from '@testing-library/react';
import { ThemeProvider } from '../contexts/ThemeContext';
import { describe, it, expect, vi, beforeEach } from 'vitest';

describe('Dark Mode Logic Verification', () => {
  beforeEach(() => {
    // Mock matchMedia
    vi.stubGlobal('matchMedia', vi.fn().mockImplementation(query => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })));
      
    // Mock localStorage
    const localStorageMock = {
      getItem: vi.fn(),
      setItem: vi.fn(),
      clear: vi.fn(),
      removeItem: vi.fn(),
    };
    vi.stubGlobal('localStorage', localStorageMock);
  });

  it('adjusts primary color for dark mode (brighter)', () => {
    // Default blue is #2563eb -> 37 99 235
    // In dark mode, it should be brighter.
    // Logic: 0.15 mix with white.
    // R: 37 + (255-37)*0.15 = 37 + 32.7 = 69.7 -> 70
    // G: 99 + (255-99)*0.15 = 99 + 23.4 = 122.4 -> 122
    // B: 235 + (255-235)*0.15 = 235 + 3 = 238
    // Expected: "70 122 238" (approx)
    
    render(
      <ThemeProvider defaultTheme="dark" defaultColor="blue">
        <div />
      </ThemeProvider>
    );

    const root = document.documentElement;
    const primary = root.style.getPropertyValue('--primary');
    
    // Check if it's the adjusted value, not the original "37 99 235"
    expect(primary).not.toBe('37 99 235');
    
    // Check exact values (allowing for rounding differences in implementation)
    const [r, g, b] = primary.split(' ').map(Number);
    expect(r).toBeGreaterThan(37); // Brighter red
    expect(g).toBeGreaterThan(99); // Brighter green
    expect(b).toBeGreaterThan(235); // Brighter blue
    
    console.log('Dark Mode Primary Blue:', primary);
  });

  it('uses standard color for light mode', () => {
    render(
      <ThemeProvider defaultTheme="light" defaultColor="blue">
        <div />
      </ThemeProvider>
    );

    const root = document.documentElement;
    const primary = root.style.getPropertyValue('--primary');
    
    // Should be original RGB
    expect(primary).toBe('37 99 235');
  });
});
