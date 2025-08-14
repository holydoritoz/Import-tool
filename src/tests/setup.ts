import '@testing-library/jest-dom';

// Mock localforage for tests
const mockLocalForage = {
  createInstance: () => ({
    iterate: jest.fn(),
    getItem: jest.fn(),
    setItem: jest.fn(),
    removeItem: jest.fn(),
    clear: jest.fn(),
  }),
};

Object.defineProperty(window, 'localforage', {
  value: mockLocalForage,
  writable: true,
});

// Mock crypto.randomUUID for tests
Object.defineProperty(window, 'crypto', {
  value: {
    randomUUID: () => 'test-uuid-' + Math.random().toString(36).substr(2, 9),
  },
  writable: true,
});
