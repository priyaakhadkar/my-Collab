import React from 'react';

export default function LoadingScreen() {
  return (
    <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
      <h2 style={{ color: 'var(--primary)', marginBottom: '1rem' }}>AI is Planning...</h2>
      <p style={{ color: 'var(--text-muted)' }}>Converting your project idea into a professional roadmap.</p>
    </div>
  );
}
