import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import api from '../services/api';
import type { User, UserRole, RegisterRequest } from '../types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (token: string, user: User) => void;
  loginWithCredentials: (email: string, password: string) => Promise<User>;
  loginDemo: (role: UserRole, email?: string, name?: string) => User;
  registerUser: (data: RegisterRequest) => Promise<User>;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Restore session from localStorage and optionally verify with /api/auth/me
    const savedToken = localStorage.getItem('nirvana_token');
    const savedUser = localStorage.getItem('nirvana_user');
    if (savedToken && savedUser) {
      setToken(savedToken);
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        setUser(null);
      }
    }
    setIsLoading(false);
  }, []);

  const login = (newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('nirvana_token', newToken);
    localStorage.setItem('nirvana_user', JSON.stringify(newUser));
  };

  const loginDemo = (role: UserRole, email?: string, name?: string): User => {
    const roleUsers: Record<UserRole, { name: string; email: string }> = {
      CITIZEN: { name: name || 'Demo Citizen', email: email || 'citizen@nirvana.demo' },
      ADMIN: { name: name || 'Demo Admin', email: email || 'admin@nirvana.demo' },
      DRIVER: { name: name || 'Demo Driver', email: email || 'driver@nirvana.demo' },
    };

    const demoUser: User = {
      id: `usr_${role.toLowerCase()}`,
      name: roleUsers[role].name,
      email: roleUsers[role].email,
      role: role,
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
    };

    login(`jwt_token_demo_${role.toLowerCase()}`, demoUser);
    return demoUser;
  };

  const loginWithCredentials = async (email: string, password: string): Promise<User> => {
    const response = await api.post('/auth/login', { email, password });
    const authData = response.data?.data;
    if (!authData || !authData.token) {
      throw new Error(response.data?.message || 'Login failed. Invalid response from server.');
    }

    const rawUser = authData.user;
    const mappedUser: User = {
      id: rawUser.id || 'usr_unknown',
      name: rawUser.name || email.split('@')[0],
      email: rawUser.email || email,
      role: (rawUser.role ? rawUser.role.toUpperCase() : 'CITIZEN') as UserRole,
      status: rawUser.status || 'ACTIVE',
      phone: rawUser.phone,
      createdAt: rawUser.createdAt || new Date().toISOString(),
    };

    login(authData.token, mappedUser);
    return mappedUser;
  };

  const registerUser = async (registerData: RegisterRequest): Promise<User> => {
    const response = await api.post('/auth/register', registerData);
    const authData = response.data?.data;
    if (!authData || !authData.token) {
      throw new Error(response.data?.message || 'Registration failed. Invalid response from server.');
    }

    const rawUser = authData.user;
    const mappedUser: User = {
      id: rawUser.id || 'usr_unknown',
      name: rawUser.name || registerData.name,
      email: rawUser.email || registerData.email,
      role: (rawUser.role ? rawUser.role.toUpperCase() : (registerData.role?.toUpperCase() || 'CITIZEN')) as UserRole,
      status: rawUser.status || 'ACTIVE',
      phone: registerData.phone,
      createdAt: rawUser.createdAt || new Date().toISOString(),
    };

    login(authData.token, mappedUser);
    return mappedUser;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('nirvana_token');
    localStorage.removeItem('nirvana_user');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        loginWithCredentials,
        loginDemo,
        registerUser,
        logout,
        isAuthenticated: !!token,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// oxlint-disable-next-line react/only-export-components
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
