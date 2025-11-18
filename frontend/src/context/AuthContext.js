import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    if (token && user) {
      setCurrentUser(JSON.parse(user));
    }
    
    setLoading(false);
  }, []);

  const login = async (credentials) => {
    // Mock authentication - accept any email/password combination
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (credentials.email && credentials.password) {
          // Create user based on email
          let user = {
            id: 1,
            name: 'John Doe',
            email: credentials.email,
            role: 'patient'
          };

          // Set different roles based on email
          if (credentials.email.includes('admin')) {
            user = {
              ...user,
              id: 1,
              name: 'Admin User',
              role: 'admin'
            };
          } else if (credentials.email.includes('doctor')) {
            user = {
              ...user,
              id: 2,
              name: 'Dr. Smith',
              role: 'doctor'
            };
          }

          // Store in localStorage
          localStorage.setItem('token', 'mock-jwt-token');
          localStorage.setItem('user', JSON.stringify(user));
          setCurrentUser(user);
          resolve(user);
        } else {
          reject(new Error('Please enter both email and password'));
        }
      }, 1000); // Simulate network delay
    });
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setCurrentUser(null);
  };

  const value = {
    currentUser,
    login,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}