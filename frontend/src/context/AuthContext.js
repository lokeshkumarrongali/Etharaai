import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth } from '../firebase';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import api from '../services/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          // Sync with backend
          const res = await api.post('/auth/sync-user', { email: firebaseUser.email });
          setUser({ ...firebaseUser, ...res.data.data });
        } catch (error) {
          console.error("Error syncing user:", error);
          setUser(firebaseUser); // Fallback
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const login = (email, password) => signInWithEmailAndPassword(auth, email, password);
  
  const signup = (email, password) => createUserWithEmailAndPassword(auth, email, password);

  const logout = () => signOut(auth);

  const [currentProfile, setCurrentProfile] = useState('member'); // 'admin' or 'member'

  const value = { user, login, signup, logout, loading, currentProfile, setCurrentProfile };

  return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
};
