import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function WorkspaceEntry({ setCurrentUser, setActiveProjectName }) {
  const navigate = useNavigate();
  const [authMode, setAuthMode] = useState('login'); // 'login' or 'signup'
  const [name, setName] = useState('');
  const [projectName, setProjectName] = useState('');
  const [role, setRole] = useState('Leader');

  const handleContinue = (e) => {
    e.preventDefault();
    if (!name.trim() || !projectName.trim()) return;

    setCurrentUser({ name, role });
    setActiveProjectName(projectName);

    if (authMode === 'signup' && role === 'Leader') {
      navigate('/create-workspace');
    } else if (role === 'Leader') {
      navigate('/leader-dashboard');
    } else {
      navigate('/role-dashboard');
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '10vh auto' }}>
      <div className="card">
        <h2 style={{ textAlign: 'center', marginBottom: '1.5rem' }}>Workspace Entry</h2>
        
        <div className="tabs">
          <div 
            className={`tab ${authMode === 'login' ? 'active' : ''}`} 
            onClick={() => setAuthMode('login')}
            style={{flex: 1, textAlign: 'center'}}
          >
            Login Existing
          </div>
          <div 
            className={`tab ${authMode === 'signup' ? 'active' : ''}`} 
            onClick={() => setAuthMode('signup')}
            style={{flex: 1, textAlign: 'center'}}
          >
            Create New (Leader)
          </div>
        </div>

        <form onSubmit={handleContinue}>
          <label style={{ fontWeight: 500 }}>Your Name</label>
          <input 
            className="input-field" 
            placeholder="Enter your name" 
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <label style={{ fontWeight: 500 }}>Project Workspace Name</label>
          <input 
            className="input-field" 
            placeholder="e.g. Hogwarts DB" 
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            required
          />

          <label style={{ fontWeight: 500 }}>Select Role</label>
          <select 
            className="input-field" 
            value={role} 
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="Leader">Leader</option>
            <option value="Frontend">Member (Frontend)</option>
            <option value="Backend">Member (Backend)</option>
            <option value="Database">Member (Database)</option>
            <option value="Documentation">Member (Documentation)</option>
            <option value="Testing">Member (Testing)</option>
          </select>

          <button type="submit" className="btn" style={{ width: '100%', marginTop: '1rem' }}>
            Continue
          </button>
        </form>
      </div>
    </div>
  );
}
