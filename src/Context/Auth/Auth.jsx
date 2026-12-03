import { useState } from 'react';
import Cookies from 'js-cookie';
import { jwtDecode } from 'jwt-decode';
import { AuthContext } from './AuthContext';
import { demoUsers } from './demoUsers';
import {
  authenticateRegisteredAccount,
  createRegisteredAccount,
  findRegisteredAccount,
} from './accounts';

const COOKIE_NAME = 'todo-auth';
const authCookies = Cookies.withAttributes({
  path: '/',
  sameSite: 'lax',
});

/**
 * Resolves a known demo token or a locally registered account token.
 */
function readUser(token) {
  if (!token) {
    return null;
  }

  const account = Object.values(demoUsers).find(
    candidate => candidate.token === token
  );

  if (!account) {
    const registered = findRegisteredAccount(token);

    return registered
      ? {
        name: registered.username,
        role: 'user',
        capabilities: ['read'],
      }
      : null;
  }

  try {
    const decoded = jwtDecode(token);

    if (
      typeof decoded.exp === 'number'
      && decoded.exp <= Date.now() / 1000
    ) {
      return null;
    }

    return {
      name: decoded.name,
      role: decoded.role,
      capabilities: [...account.capabilities],
    };
  } catch {
    return null;
  }
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(
    () => readUser(authCookies.get(COOKIE_NAME))
  );
  const [error, setError] = useState('');

  function startSession(token) {
    const nextUser = readUser(token);

    if (!nextUser) {
      setError('Unable to restore this account.');
      return false;
    }

    authCookies.set(COOKIE_NAME, token, { expires: 1 });
    setUser(nextUser);
    setError('');
    return true;
  }

  function login(rawUsername, password) {
    const username = rawUsername.trim().toLowerCase();

    try {
      let account;

      if (Object.hasOwn(demoUsers, username)) {
        const demo = demoUsers[username];
        account = demo.password === password ? demo : null;
      } else {
        account = authenticateRegisteredAccount(username, password);
      }

      if (!account) {
        setError('Incorrect username or password.');
        return false;
      }

      return startSession(account.token);
    } catch {
      setError('Unable to log in. Please try again.');
      return false;
    }
  }

  function register(username, password) {
    try {
      const account = createRegisteredAccount(username, password);
      return startSession(account.token);
    } catch (registrationError) {
      setError(registrationError.message);
      return false;
    }
  }

  function logout() {
    authCookies.remove(COOKIE_NAME);
    setUser(null);
    setError('');
  }

  function clearError() {
    setError('');
  }

  function can(capability) {
    return user !== null && user.capabilities.includes(capability);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loggedIn: user !== null,
        error,
        login,
        register,
        logout,
        clearError,
        can,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}