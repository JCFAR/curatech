
import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth, db } from '../services/firebase';
import { onAuthStateChanged, User, signInWithEmailAndPassword, signOut, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export interface UserProfile {
  uid: string;
  role: 'admin' | 'nurse';
  plan: 'free' | 'professional' | 'team';
  teamId: string;
}

interface AuthContextType {
  currentUser: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<any>;
  logout: () => Promise<any>;
  signup: (email: string, password: string) => Promise<any>;
  updateProfileData: (updates: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const login = (email: string, password: string) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  const logout = () => {
    return signOut(auth);
  };

  const signup = (email: string, password: string) => {
    return createUserWithEmailAndPassword(auth, email, password);
  }

  const updateProfileData = async (updates: Partial<UserProfile>) => {
    if (!currentUser) return;
    const docRef = doc(db, 'profiles', currentUser.uid);
    await setDoc(docRef, updates, { merge: true });
    setUserProfile(prev => prev ? { ...prev, ...updates } : null);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        try {
          const docRef = doc(db, 'profiles', user.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            setUserProfile(docSnap.data() as UserProfile);
          } else {
            const defaultProfile: UserProfile = {
              uid: user.uid,
              role: 'admin',
              plan: 'team',
              teamId: user.uid, 
            };
            await setDoc(docRef, defaultProfile);
            setUserProfile(defaultProfile);
          }
        } catch (error) {
          console.error("Error fetching user profile:", error);
          // Si falla por reglas de seguridad en Firestore, damos un perfil local básico
          setUserProfile({
            uid: user.uid,
            role: 'admin',
            plan: 'team',
            teamId: user.uid, 
          });
        }
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    userProfile,
    loading,
    login,
    logout,
    signup,
    updateProfileData,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
