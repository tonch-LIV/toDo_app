import bcrypt from 'bcryptjs';
import { v4 as uuid } from 'uuid';
import { demoUsers } from './demoUsers';

const STORAGE_KEY = 'todo-accounts';
const USERNAME_PATTERN = /^[a-z0-9_-]{3,30}$/;

/**
 * Loads locally registered accounts, ignoring unusable saved records.
 */
function readAccounts() {
  try {
    const accounts = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || '[]'
    );

    if (!Array.isArray(accounts)) {
      return [];
    }

    return accounts.filter(account => (
      account !== null
      && typeof account === 'object'
      && typeof account.username === 'string'
      && USERNAME_PATTERN.test(account.username)
      && typeof account.passwordHash === 'string'
      && typeof account.token === 'string'
      && account.token.startsWith('local:')
    ));
  } catch {
    return [];
  }
}

export function findRegisteredAccount(token) {
  return readAccounts().find(account => account.token === token) || null;
}

export function authenticateRegisteredAccount(username, password) {
  const account = readAccounts().find(
    candidate => candidate.username === username
  );

  if (!account || bcrypt.truncates(password)) {
    return null;
  }

  return bcrypt.compareSync(password, account.passwordHash)
    ? account
    : null;
}

export function createRegisteredAccount(rawUsername, password) {
  const username = rawUsername.trim().toLowerCase();

  if (!USERNAME_PATTERN.test(username)) {
    throw new Error(
      'Use 3–30 letters, numbers, underscores, or hyphens for the username.'
    );
  }

  if (password.length < 8) {
    throw new Error('Use a password with at least 8 characters.');
  }

  if (bcrypt.truncates(password)) {
    throw new Error('This password is too long. Please use a shorter one.');
  }

  const accounts = readAccounts();

  if (
    Object.hasOwn(demoUsers, username)
    || accounts.some(account => account.username === username)
  ) {
    throw new Error('That username is already taken.');
  }

  const account = {
    username,
    passwordHash: bcrypt.hashSync(password, 10),
    token: `local:${uuid()}`,
  };

  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([...accounts, account])
    );
  } catch {
    throw new Error('Unable to save this account in this browser.');
  }

  return account;
}