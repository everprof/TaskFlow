import { createContext, useContext, useEffect, useState } from "react";

import {
  getAuthenticatedUser,
  registerUser,
  loginUser,
  logoutUser,
} from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check whether a user is already logged in
  const refreshUser = async () => {
    try {
      const data = await getAuthenticatedUser();
      setUser(data);
      return data;
    } catch (error) {
      setUser(null);
      return null;
    }
  };

  useEffect(() => {
    const checkAuthentication = async () => {
      await refreshUser();
      setLoading(false);
    };

    checkAuthentication();
  }, []);

  // Register a new user
  const register = async (userData) => {
    const data = await registerUser(userData);
    setUser(data.user);
    return data;
  };

  // Log in an existing user
  const login = async (credentials) => {
    const data = await loginUser(credentials);
    setUser(data.user);
    return data;
  };

  // Log out the current user
  const logout = async () => {
    await logoutUser();
    setUser(null);
  };

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    isEmailVerified: Boolean(user?.email_verified_at),
    register,
    login,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Custom hook for accessing authentication
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }

  return context;
}
