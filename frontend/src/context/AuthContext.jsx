// src/context/AuthContext.jsx
import React, { createContext, useContext, useEffect, useState } from 'react';
import { jwtDecode } from 'jwt-decode';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [userId, setUserId] = useState(null);
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
        try {
            const decoded = jwtDecode(token);
            setUserId(decoded.userId || decoded.id || null);
            setIsLoggedIn(true);
        } catch (error) {
            setUserId(null);
            setIsLoggedIn(false);
        }
        }
    }, []);

    return (
        <AuthContext.Provider value={{ userId, isLoggedIn, setUserId, setIsLoggedIn }}>
        {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
