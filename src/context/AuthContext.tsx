import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, SafetyStatusType } from '../types';
import { storageService } from '../services/storageService';
import { meshEngine } from '../services/meshEngine';

interface AuthContextType {
  profile: UserProfile;
  isAuthenticated: boolean;
  isGuest: boolean;
  loginAsGuest: () => void;
  loginWithCredentials: (username: string, pass: string) => boolean;
  registerAccount: (name: string, role?: UserProfile['role']) => void;
  updateProfile: (updated: Partial<UserProfile>) => void;
  updateSafetyStatus: (status: SafetyStatusType) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<UserProfile>(() => storageService.getProfile());
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);

  useEffect(() => {
    // Initialize mesh engine with user's node ID and display name
    meshEngine.init(profile.id, profile.displayName);
  }, [profile.id, profile.displayName]);

  const loginAsGuest = () => {
    const updated = storageService.getProfile();
    updated.isGuest = true;
    storageService.saveProfile(updated);
    setProfile(updated);
    setIsAuthenticated(true);
  };

  const loginWithCredentials = (username: string, _pass: string) => {
    const current = { ...profile, displayName: username, isGuest: false };
    storageService.saveProfile(current);
    setProfile(current);
    setIsAuthenticated(true);
    return true;
  };

  const registerAccount = (name: string, role: UserProfile['role'] = 'CITIZEN') => {
    const current: UserProfile = {
      ...profile,
      displayName: name,
      isGuest: false,
      role
    };
    storageService.saveProfile(current);
    setProfile(current);
    setIsAuthenticated(true);
  };

  const updateProfile = (updated: Partial<UserProfile>) => {
    const newProfile = { ...profile, ...updated };
    storageService.saveProfile(newProfile);
    setProfile(newProfile);
  };

  const updateSafetyStatus = (status: SafetyStatusType) => {
    const newProfile: UserProfile = {
      ...profile,
      safetyStatus: status,
      lastStatusUpdate: Date.now()
    };
    storageService.saveProfile(newProfile);
    setProfile(newProfile);

    // Broadcast status change across the decentralized mesh
    meshEngine.sendPacket('STATUS_BEACON', {
      nodeId: newProfile.id,
      name: newProfile.displayName,
      status,
      timestamp: Date.now()
    }, '*');
  };

  const logout = () => {
    // Return to guest mode or clean profile
    const freshGuest = storageService.getProfile();
    freshGuest.isGuest = true;
    storageService.saveProfile(freshGuest);
    setProfile(freshGuest);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider
      value={{
        profile,
        isAuthenticated,
        isGuest: profile.isGuest,
        loginAsGuest,
        loginWithCredentials,
        registerAccount,
        updateProfile,
        updateSafetyStatus,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
