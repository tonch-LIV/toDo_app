import { useContext } from 'react';
import { AuthContext } from '../../Context/Auth/AuthContext';

export default function Auth({ capability, children }) {
  const { loggedIn, can } = useContext(AuthContext);

  const allowed = loggedIn
    && (capability === undefined || can(capability));

  return allowed ? children : null;
}