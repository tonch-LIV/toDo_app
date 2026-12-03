import { beforeEach, describe, expect, jest, test } from '@jest/globals';
import {
  authenticateRegisteredAccount,
  createRegisteredAccount,
} from './accounts';

jest.mock('uuid', () => {
  let nextId = 0;
  return {
    v4: () => `account-test-${++nextId}`,
  };
});

const PASSWORD = 'DemoPass123!';

beforeEach(() => {
  localStorage.removeItem('todo-accounts');
});

describe('Registered account validation', () => {
  test.each([
    ['short_password', 'short', 'at least 8 characters'],
    ['long_password', 'a'.repeat(73), 'too long'],
    ['unicode_password', '😀'.repeat(19), 'too long'],
  ])('rejects %s without saving an account', (username, password, message) => {
    expect(() => createRegisteredAccount(username, password)).toThrow(
      message
    );
    expect(localStorage.getItem('todo-accounts')).toBeNull();
  });

  test('rejects a duplicate registered username without replacing its account', () => {
    createRegisteredAccount('learner_1', PASSWORD);
    const original = localStorage.getItem('todo-accounts');

    expect(() => createRegisteredAccount(
      '  LEARNER_1  ',
      PASSWORD
    )).toThrow('That username is already taken.');

    expect(localStorage.getItem('todo-accounts')).toBe(original);
  });

  test('rejects an oversized login password even when its prefix matches', () => {
    const password = 'a'.repeat(72);
    createRegisteredAccount('learner_1', password);

    expect(authenticateRegisteredAccount(
      'learner_1',
      password
    )).not.toBeNull();

    expect(authenticateRegisteredAccount(
      'learner_1',
      `${password}b`
    )).toBeNull();
  });
});