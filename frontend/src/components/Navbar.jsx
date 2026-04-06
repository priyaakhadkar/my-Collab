import React from 'react';
import { Link } from 'react-router-dom';

export default function Navbar({ currentUser }) {
  return (
    <nav style={{ padding: '1rem 2rem', backgroundColor: '#fff', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <Link to="/" style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--primary)' }}>CollabSpace</Link>
      <div>
        {currentUser ? (
          <span style={{ fontWeight: 500 }}>Signed in as: {currentUser.name} ({currentUser.role})</span>
        ) : (
          <Link to="/entry" className="btn btn-outline">Sign In</Link>
        )}
      </div>
    </nav>
  );
}
