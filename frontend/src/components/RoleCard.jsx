import React from 'react';

export default function RoleCard({ role, memberName }) {
  return (
    <div style={{ padding: '0.5rem 1rem', border: '1px solid var(--border)', borderRadius: '0.375rem', backgroundColor: '#f1f5f9', display: 'inline-block', margin: '0.5rem 0.5rem 0 0' }}>
      <strong>{memberName}</strong> - <span style={{ color: 'var(--text-muted)' }}>{role}</span>
    </div>
  );
}
