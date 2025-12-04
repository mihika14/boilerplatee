import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  
  // Destructure register from context
  const { login, register } = useAuth(); 
  
  const navigate = useNavigate();
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    let success = false;
    
    if (isLogin) {
      success = login(formData.email, formData.password);
    } else {
      // This is where your error was happening
      if (typeof register === 'function') {
        success = register(formData.name, formData.email, formData.password);
      } else {
        console.error("Register function is not defined in AuthContext");
        setError("System Error: Register not available");
        return;
      }
    }

    if (success) {
      navigate('/chat');
    } else {
      setError('Invalid credentials or failed to register');
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '90vh' }}>
      <div className="card" style={{ width: '400px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          {isLogin ? 'Welcome Back' : 'Join Us'}
        </h2>
        
        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <div className="input-group">
              <input 
                className="input-field" 
                placeholder="Full Name" 
                required
                onChange={(e) => setFormData({...formData, name: e.target.value})} 
              />
            </div>
          )}
          <div className="input-group">
            <input 
              className="input-field" 
              type="email" 
              placeholder="Email Address" 
              required
              onChange={(e) => setFormData({...formData, email: e.target.value})} 
            />
          </div>
          <div className="input-group">
            <input 
              className="input-field" 
              type="password" 
              placeholder="Password" 
              required
              onChange={(e) => setFormData({...formData, password: e.target.value})} 
            />
          </div>

          {error && <p style={{ color: 'red', fontSize: '0.8rem', textAlign: 'center' }}>{error}</p>}

          <button className="btn btn-primary" type="submit" style={{ width: '100%', marginTop: '1rem' }}>
            {isLogin ? 'Sign In' : 'Sign Up'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.9rem', cursor: 'pointer', opacity: 0.7 }} 
           onClick={() => {
             setIsLogin(!isLogin);
             setError('');
           }}>
          {isLogin ? "Don't have an account? Register" : "Already have an account? Login"}
        </p>
      </div>
    </div>
  );
};

export default Login;