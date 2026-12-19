import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '../config/firebase';
import { isAllowedEmail } from '../utils/validateDomain';
import { getOrCreateUserProfile } from '../services/userService';
import { ERROR_MESSAGES } from '../config/constants';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);       // Firebase user
  const [profile, setProfile] = useState(null); // Firestore data (role, etc.)
  const [loading, setLoading] = useState(true); // true while checking session
  const [error, setError] = useState('');

  useEffect(() => {
    // Runs on app start, after login, and after logout
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      // 1. Nobody logged in
      if (!firebaseUser) {
        setUser(null);
        setProfile(null);
        setLoading(false);
        return;
      }

      // 2. Wrong domain: kick the user out and show the error
      if (!isAllowedEmail(firebaseUser.email)) {
        setError(ERROR_MESSAGES.DOMAIN_RESTRICTED);
        await signOut(auth); // triggers this callback again with null
        return;
      }

      // 3. Allowed domain: load profile and grant access
      try {
        const userProfile = await getOrCreateUserProfile(firebaseUser);
        setProfile(userProfile);
        setUser(firebaseUser);
        setError('');
      } catch (err) {
        console.error('Profile error:', err.code, err.message);
        setError(ERROR_MESSAGES.LOGIN_FAILED);
        await signOut(auth);
        return;
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const logout = async () => {
    await signOut(auth);
  };

  const value = {
    user,
    profile,
    loading,
    error,
    setError,
    logout,
    isAdmin: profile?.role === 'admin',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);