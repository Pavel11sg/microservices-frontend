import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { authService } from '../services/authService';

export interface User {
    id: string;
    email: string;
    username: string;
    name?: string;
    roles: string[];
}

export interface AuthContextType {
    user: User | null;
    login: (userData: User, token: string) => void;
    logout: () => void;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const initializeAuth = async () => {
            const token = localStorage.getItem('accessToken');
            const userData = localStorage.getItem('user');

            if (token && userData) {
                try {
                    const expiresAt = authService.getTokenExpirationTime(token);
                    const timeUntilExpiry = expiresAt - Date.now();

                    if (timeUntilExpiry <= 300000) { // 5 minutes
                        try {
                            await authService.refreshToken();
                            console.log('Token refreshed successfully on app start');
                            setUser(JSON.parse(userData));
                        } catch (refreshError) {
                            console.error('Token refresh failed on app start:', refreshError);
                            authService.clearAuthData();
                            setUser(null);
                        }
                    } else {
                        setUser(JSON.parse(userData));
                    }
                } catch (error) {
                    console.error('Error initializing auth:', error);
                    authService.clearAuthData();
                    setUser(null);
                }
            }
            setIsLoading(false);
        };

        initializeAuth();
    }, []);

    const login = (userData: User, token: string) => {
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('accessToken', token);
    };

    const logout = () => {
        setUser(null);
        authService.clearAuthData();
    };

    const value = {
        user,
        login,
        logout,
        isLoading
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};