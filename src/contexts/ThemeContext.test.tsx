/**
 * @vitest-environment jsdom
 */
import { render, screen, cleanup } from '@testing-library/react';
import { ThemeProvider, useTheme } from './ThemeContext';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import userEvent from '@testing-library/user-event';

// Mock component to consume context
const TestComponent = () => {
  const { radius, setRadius, scaling, setScaling } = useTheme();
  return (
    <div>
      <span data-testid="radius-value">{radius}</span>
      <span data-testid="scaling-value">{scaling}</span>
      <button onClick={() => setRadius(1.0)}>Set Radius Max</button>
      <button onClick={() => setScaling(1.1)}>Set Scaling Max</button>
    </div>
  );
};

describe('ThemeContext', () => {
  beforeEach(() => {
    // Mock localStorage
    const localStorageMock = (function() {
      let store: Record<string, string> = {};
      return {
        getItem: function(key: string) {
          return store[key] || null;
        },
        setItem: function(key: string, value: string) {
          store[key] = value.toString();
        },
        clear: function() {
          store = {};
        },
        removeItem: function(key: string) {
          delete store[key];
        }
      };
    })();
    
    // Use vi.stubGlobal for better compatibility
    vi.stubGlobal('localStorage', localStorageMock);

    // Mock matchMedia
    vi.stubGlobal('matchMedia', vi.fn().mockImplementation(query => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(), // deprecated
        removeListener: vi.fn(), // deprecated
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })));

    // Clear document styles
    if (typeof document !== 'undefined') {
      document.documentElement.style.cssText = '';
      document.body.innerHTML = '';
    }
  });

  afterEach(() => {
    cleanup();
  });

  it('provides default values', () => {
    render(
      <ThemeProvider>
        <TestComponent />
      </ThemeProvider>
    );
    
    expect(screen.getByTestId('radius-value').textContent).toBe('0.5');
    expect(screen.getByTestId('scaling-value').textContent).toBe('1');
  });

  it('updates CSS variable when radius changes', async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <TestComponent />
      </ThemeProvider>
    );

    const button = screen.getByText('Set Radius Max');
    await user.click(button);

    expect(screen.getByTestId('radius-value').textContent).toBe('1');
    expect(document.documentElement.style.getPropertyValue('--radius')).toBe('1rem');
  });

  it('updates font-size when scaling changes', async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <TestComponent />
      </ThemeProvider>
    );

    const button = screen.getByText('Set Scaling Max');
    await user.click(button);

    expect(screen.getByTestId('scaling-value').textContent).toBe('1.1');
    // 1.1 * 100 = 110%
    expect(document.documentElement.style.fontSize).toBe('110%');
  });
});
