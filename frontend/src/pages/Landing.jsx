import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div style={{ textAlign: 'center', marginTop: '10vh' }}>
      <h1 style={{ fontSize: '3.5rem', color: 'var(--primary)' }}>CollabSpace</h1>
      <p style={{ fontSize: '1.25rem', color: 'var(--text-muted)', marginBottom: '2rem' }}>
        Student Project Collaboration Hub
      </p>
      <button className="btn" onClick={() => navigate('/entry')} style={{ fontSize: '1.125rem', padding: '0.75rem 2rem' }}>
        Enter Workspace
      </button>
    </div>
  );
}
