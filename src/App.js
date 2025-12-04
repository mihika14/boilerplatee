import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Chatbot from './pages/Chatbot';
import UserManagement from './pages/UserManagement';
import FileTrainingBot from './pages/FileTrainingBot';

// Private Route Component for Protection
const PrivateRoute = ({ children, roles }) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (roles && !roles.includes(user.role)) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Access Denied</div>;
  }

  return children;
};

const AppContent = () => {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Navigate to="/chat" />} />
        <Route path="/login" element={<Login />} />
        
        {/* Protected Chat Route */}
        <Route path="/chat" element={
          <PrivateRoute>
            <Chatbot />
          </PrivateRoute>
        } />

        {/* Protected Admin Route */}
        <Route path="/admin" element={
          <PrivateRoute roles={['admin']}>
            <UserManagement />
          </PrivateRoute>
        } />

         <Route path="/trainBot" element={
          <PrivateRoute roles={['admin']}>
            <FileTrainingBot />
          </PrivateRoute>
        } />
      </Routes>
    </>
  );
};

const App = () => {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
};

export default App;