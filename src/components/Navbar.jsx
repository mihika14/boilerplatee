import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon, LogOut, Shield } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav style={{ padding: '1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)' }}>
      <div style={{ fontWeight: 'bold', fontSize: '1.2rem', color: 'var(--accent)' }}>
        AI_Portal
      </div>
      <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
        {user && (
          <>
            <Link to="/chat" style={{ textDecoration: 'none', color: 'var(--text-primary)' }}>Chat</Link>
            {user.role === 'admin' && (
              <Link to="/admin" style={{ display: 'flex', alignItems: 'center', gap: '5px', textDecoration: 'none', color: 'var(--text-primary)' }}>
                <Shield size={16} /> Users
              </Link>
            )}
            <Link to="/trainBot" style={{ textDecoration: 'none', color: 'var(--text-primary)' }}>Knowledge Base</Link>
        
            <span style={{ opacity: 0.6 }}>Hi, {user.name}</span>
            <button onClick={handleLogout} className="btn" style={{ padding: '5px' }}>
              <LogOut size={20} color="var(--text-primary)" />
            </button>
          </>
        )}
        <button onClick={toggleTheme} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} color="orange" />}
        </button>
      </div>
    </nav>
  );
};

export default Navbar;