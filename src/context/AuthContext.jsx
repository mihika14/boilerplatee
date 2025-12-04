import React, { createContext, useState, useContext } from 'react';

const AuthContext = createContext();

// Mock User Data
const MOCK_USERS = [
  { id: 1, name: 'Admin User', email: 'admin@test.com', password: '123', role: 'admin' },
  { id: 2, name: 'Regular User', email: 'user@test.com', password: '123', role: 'user' },
];

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  const login = (email, password) => {
    const foundUser = MOCK_USERS.find(u => u.email === email && u.password === password);
    if (foundUser) {
      setUser(foundUser);
      return true;
    }
    return false;
  };

  // --- THIS FUNCTION MUST BE DEFINED ---
  const register = (name, email, password) => {
    const newUser = { 
      id: Date.now(), 
      name, 
      email, 
      password, 
      role: 'user' // Default role for new users
    };
    MOCK_USERS.push(newUser);
    setUser(newUser);
    return true;
  };
  // -------------------------------------

  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ 
      user, 
      login, 
      register, // <--- MAKE SURE THIS IS HERE
      logout, 
      getAllUsers: () => MOCK_USERS 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);