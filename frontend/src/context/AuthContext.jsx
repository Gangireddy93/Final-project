import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('pg_pro_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const data = await api.getMe();
        setUser(data.user);
      } catch (err) {
        console.warn('Session expired or invalid, logging out.');
        logout();
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [token]);

  const login = async (identifier, password) => {
    const res = await api.login({ identifier, password });
    localStorage.setItem('pg_pro_token', res.token);
    setToken(res.token);
    setUser(res.user);
    return res;
  };

  const registerOwner = async (formData) => {
    const res = await api.registerOwner(formData);
    localStorage.setItem('pg_pro_token', res.token);
    setToken(res.token);
    setUser(res.user);
    return res;
  };

  const logout = () => {
    localStorage.removeItem('pg_pro_token');
    setToken(null);
    setUser(null);
  };

  // Instant pre-seeded credentials switcher for pair testing
  const switchRoleDemo = async (roleType) => {
    try {
      let identifier = '9876543210';
      let password = 'password123';

      if (roleType === 'employee' || roleType === 'manager') {
        identifier = '9876543220';
        password = 'manager123';
      } else if (roleType === 'cook' || roleType === 'food_manager') {
        identifier = '9876543221';
        password = 'cook123';
      } else if (roleType === 'resident') {
        identifier = '9876543010'; // Rahul Sharma
        password = 'resident123';
      } else if (roleType === 'admin') {
        identifier = '9999999999';
        password = 'admin123';
      }

      await login(identifier, password);
    } catch (err) {
      console.error('Demo switch error:', err);
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, registerOwner, logout, switchRoleDemo }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

