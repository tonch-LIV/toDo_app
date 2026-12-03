import { useState } from 'react';
import Cookies from 'js-cookie';
import { jwtDecode } from 'jwt-decode';
import { AuthContext } from './AuthContext';
import { demoUsers } from './demoUsers';

const COOKIE_NAME = 'todo-auth';
const authCookies = Cookies.withAttributes({
  path: '/',
  sameSite: 'lax',
});

/**
 * Reads a known demonstration token and supplies its account permissions.
 */
function readUser(token) {
  const account = Object.values(demoUsers).find(
    candidate => candidate.token === token
  );

  if (!account) {
    return null;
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

  function login(username, password) {
    const account = Object.hasOwn(demoUsers, username)
      ? demoUsers[username]
      : null;

    if (!account || account.password !== password) {
      setError('Incorrect username or password.');
      return false;
    }

    const nextUser = readUser(account.token);

    if (!nextUser) {
      setError('Unable to restore this account.');
      return false;
    }

    authCookies.set(COOKIE_NAME, account.token, { expires: 1 });
    setUser(nextUser);
    setError('');
    return true;
  }

  function logout() {
    authCookies.remove(COOKIE_NAME);
    setUser(null);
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
        logout,
        can,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}