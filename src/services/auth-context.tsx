import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from './api';

export interface User {
  id: string;
  name: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  register: (name: string, email: string, password: string) => Promise<{ success: boolean; message: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Load auth state on mount
  useEffect(() => {
    async function loadAuth() {
      try {
        const storedToken = await AsyncStorage.getItem('vaani_auth_token');
        const storedUser = await AsyncStorage.getItem('vaani_auth_user');

        if (storedToken && storedUser) {
          const parsedUser = JSON.parse(storedUser);
          setToken(storedToken);
          setUser(parsedUser);

          // Configure Axios Authorization header
          api.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;

          // Async background check to verify if the token is still valid on the server
          api.get('/auth/me')
            .then((res) => {
              if (res.data.success && res.data.user) {
                // Keep credentials and update if changed
                AsyncStorage.setItem('vaani_auth_user', JSON.stringify(res.data.user));
                setUser(res.data.user);
              }
            })
            .catch(async (err) => {
              console.warn('[AuthContext] Session invalid or expired:', err.message);
              // Handle silent token expiration if unauthorized (401)
              if (err.response && err.response.status === 401) {
                await cleanUpAuth();
              }
            });
        }
      } catch (error) {
        console.error('[AuthContext] Failed to load auth from storage:', error);
      } finally {
        setIsLoading(false);
      }
    }

    loadAuth();
  }, []);

  const cleanUpAuth = async () => {
    setUser(null);
    setToken(null);
    delete api.defaults.headers.common['Authorization'];
    await AsyncStorage.multiRemove(['vaani_auth_token', 'vaani_auth_user']);
  };

  const login = async (email: string, password: string) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      
      if (response.data.success && response.data.token) {
        const { token: userToken, user: userData } = response.data;
        
        // Save to state
        setToken(userToken);
        setUser(userData);

        // Configure headers
        api.defaults.headers.common['Authorization'] = `Bearer ${userToken}`;

        // Save to persistent storage
        await AsyncStorage.setItem('vaani_auth_token', userToken);
        await AsyncStorage.setItem('vaani_auth_user', JSON.stringify(userData));

        return { success: true, message: 'Logged in successfully' };
      }
      return { success: false, message: response.data.message || 'Login failed' };
    } catch (error: any) {
      console.error('[AuthContext Login Error]:', error);
      const msg = error.response?.data?.message || 'Failed to connect to authentication server.';
      return { success: false, message: msg };
    }
  };

  const register = async (name: string, email: string, password: string) => {
    try {
      const response = await api.post('/auth/register', { name, email, password });
      
      if (response.data.success && response.data.token) {
        const { token: userToken, user: userData } = response.data;
        
        // Save to state
        setToken(userToken);
        setUser(userData);

        // Configure headers
        api.defaults.headers.common['Authorization'] = `Bearer ${userToken}`;

        // Save to persistent storage
        await AsyncStorage.setItem('vaani_auth_token', userToken);
        await AsyncStorage.setItem('vaani_auth_user', JSON.stringify(userData));

        return { success: true, message: 'Registered and logged in successfully!' };
      }
      return { success: false, message: response.data.message || 'Registration failed' };
    } catch (error: any) {
      console.error('[AuthContext Register Error]:', error);
      const msg = error.response?.data?.message || 'Failed to register account.';
      return { success: false, message: msg };
    }
  };

  const logout = async () => {
    await cleanUpAuth();
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
