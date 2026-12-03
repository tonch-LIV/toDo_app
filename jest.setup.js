import '@testing-library/jest-dom';
import { jest } from '@jest/globals';

const originalGetComputedStyle = window.getComputedStyle;
window.getComputedStyle = element => originalGetComputedStyle(element);

HTMLElement.prototype.scrollIntoView = jest.fn();

window.matchMedia = jest.fn(query => ({
  media: query,
  matches: false,
  onchange: null,
  addListener: jest.fn(),
  removeListener: jest.fn(),
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  dispatchEvent: jest.fn(),
}));

if (!document.fonts) {
  Object.defineProperty(document, 'fonts', {
    configurable: true,
    value: {
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    },
  });
}

window.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};