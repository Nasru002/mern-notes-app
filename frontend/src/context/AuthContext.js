import React, { createContext, useState, useContext, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Check if user is already logged in on mount
    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        try {
            const response = await authAPI.getCurrentUser();
            setUser(response.data);
        } catch (err) {
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    const login = async (rollNumber, password) => {
        try {
            setError(null);
            const response = await authAPI.login(rollNumber, password);

            if (response.data.success) {
                setUser(response.data.user);
                return { success: true, user: response.data.user };
            }
        } catch (err) {
            let errorMessage = 'Login failed';
            if (err.response) {
                errorMessage = err.response.data?.error || 'Invalid credentials';
            } else if (err.request) {
                // If there's no response, it's a network error (server down or CORS issue)
                errorMessage = 'Server unreachable or network error. Please verify the backend is running and CORS is configured correctly.';
            } else {
                errorMessage = err.message;
            }
            setError(errorMessage);
            return { success: false, error: errorMessage };
        }
    };

    const logout = async () => {
        try {
            await authAPI.logout();
            setUser(null);
        } catch (err) {
            console.error('Logout error:', err);
            setUser(null);
        }
    };

    const updateUser = (newData) => {
        setUser(prev => ({ ...prev, ...newData }));
    };

    const value = {
        user,
        loading,
        error,
        login,
        logout,
        updateUser,
        checkAuth,
        isAuthenticated: !!user,
        isTeacher: user?.role === 'teacher',
        isStudent: user?.role === 'student',
        isAdmin: user?.role === 'admin'
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
