// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import * as matchers from '@testing-library/jest-dom/matchers';
import { Settings } from './index';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { describe, it, expect, vi } from 'vitest';

expect.extend(matchers);

// Mock translation
const t = (key: string) => key;
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t,
    i18n: {
      language: 'en',
      changeLanguage: vi.fn(),
    },
  }),
}));

// Mock sonner
vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
  },
}));

// Mock matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(), // deprecated
    removeListener: vi.fn(), // deprecated
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
  writable: true,
});

// Mock Switch to avoid Radix UI issues in test
vi.mock('@/components/ui/Switch', () => ({
  Switch: () => <div data-testid="mock-switch" />,
}));

describe('Settings Page', () => {
  it('renders Appearance section with Radius and Scaling settings', () => {
    render(
      <ThemeProvider>
        <Settings />
      </ThemeProvider>
    );

    // Check for Appearance section
    expect(screen.getByText('Appearance')).toBeInTheDocument();

    // Check for Radius section
    expect(screen.getByText('Radius')).toBeInTheDocument();
    // Check for Radius options
    expect(screen.getByText('XS')).toBeInTheDocument();
    expect(screen.getByText('LG')).toBeInTheDocument();

    // Check for Scaling section
    expect(screen.getByText('Scaling')).toBeInTheDocument();
    // Check for Scaling options
    expect(screen.getByText('95%')).toBeInTheDocument();
    expect(screen.getByText('110%')).toBeInTheDocument();
  });
});
