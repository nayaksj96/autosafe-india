import React, { useState, useEffect, createContext, useContext, useCallback } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { User, UserRole, Driver } from './types';
import { apiService } from './services/api';
import WelcomePage from './pages/WelcomePage';
import AuthPage from './pages/AuthPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import DriverDashboardPage from './pages/DriverDashboardPage';
import PublicDashboardPage from './pages/PublicDashboardPage';

interface AuthContextType {
  user: User | Driver | null;
  loading: boolean;
  login: (email: string, role: UserRole, password_from_form: string) => Promise<void>;
  logout: () => void;
  registerPublic: (data: Omit<User, 'id' | 'role'> & {password: string}) => Promise<{message: string}>;
  registerDriver: (data: FormData) => Promise<{message: string}>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | Driver | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkLoggedIn = async () => {
      const token = localStorage.getItem('autosafet-token');
      if (token) {
        try {
          const fetchedUser = await apiService.getMe();
          setUser(fetchedUser);
        } catch (error) {
          console.error("Session expired or invalid.", error);
          localStorage.removeItem('autosafet-token');
          setUser(null);
        }
      }
      setLoading(false);
    };
    checkLoggedIn();
  }, []);

  const login = useCallback(async (email: string, role: UserRole, password_from_form: string) => {
    setLoading(true);
    try {
        const { token, user: loggedInUser } = await apiService.login(email, role, password_from_form);
        if (loggedInUser && token) {
            setUser(loggedInUser);
            localStorage.setItem('autosafet-token', token);
        } else {
            throw new Error("Invalid credentials or role mismatch.");
        }
    } finally {
        setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('autosafet-token');
  }, []);

  const registerPublic = useCallback(async (data: Omit<User, 'id' | 'role'> & {password: string}) => {
      return apiService.registerPublic(data);
  }, []);

  const registerDriver = useCallback(async (data: FormData) => {
      return apiService.registerDriver(data);
  }, []);

  const value = { user, loading, login, logout, registerPublic, registerDriver };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

const ProtectedRoute: React.FC<{ children: React.ReactNode; allowedRoles: UserRole[] }> = ({ children, allowedRoles }) => {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-yellow-500"></div>
            </div>
        );
    }

    if (!user || !allowedRoles.includes(user.role)) {
        return <Navigate to="/auth/signin" state={{ from: location }} replace />;
    }

    return <>{children}</>;
};

export default function App() {
  return (
    <AuthProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<WelcomePage />} />
          <Route path="/auth/:mode" element={<AuthPage />} />
          <Route 
            path="/admin/dashboard" 
            element={
              <ProtectedRoute allowedRoles={[UserRole.Admin]}>
                <AdminDashboardPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/driver/dashboard" 
            element={
              <ProtectedRoute allowedRoles={[UserRole.Driver]}>
                <DriverDashboardPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/public/dashboard" 
            element={
              <ProtectedRoute allowedRoles={[UserRole.Public]}>
                <PublicDashboardPage />
              </ProtectedRoute>
            } 
          />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </HashRouter>
    </AuthProvider>
  );
}
