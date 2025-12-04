import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Trash2, Edit } from 'lucide-react';

const UserManagement = () => {
  const { getAllUsers } = useAuth();
  const users = getAllUsers();

  return (
    <div style={{ maxWidth: '800px', margin: '2rem auto' }}>
      <div className="card">
        <h2 style={{ marginBottom: '1.5rem' }}>User Management</h2>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              <th style={{ padding: '10px' }}>Name</th>
              <th style={{ padding: '10px' }}>Email</th>
              <th style={{ padding: '10px' }}>Role</th>
              <th style={{ padding: '10px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '15px 10px' }}>{u.name}</td>
                <td style={{ padding: '15px 10px' }}>{u.email}</td>
                <td style={{ padding: '15px 10px' }}>
                  <span style={{ 
                    padding: '4px 8px', 
                    borderRadius: '12px', 
                    fontSize: '0.8rem',
                    background: u.role === 'admin' ? 'rgba(99, 102, 241, 0.2)' : 'rgba(107, 114, 128, 0.2)',
                    color: u.role === 'admin' ? 'var(--accent)' : 'inherit'
                  }}>
                    {u.role.toUpperCase()}
                  </span>
                </td>
                <td style={{ padding: '15px 10px', display: 'flex', gap: '10px' }}>
                  <Edit size={16} style={{ cursor: 'pointer' }} />
                  <Trash2 size={16} color="red" style={{ cursor: 'pointer' }} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserManagement;