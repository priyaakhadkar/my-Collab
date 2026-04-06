import React from 'react';

const AVAILABLE_ROLES = ["Frontend", "Backend", "Database", "Documentation", "Testing"];

export default function TeamForm({ teamMembers, setTeamMembers }) {
  const handleAddMember = () => {
    setTeamMembers([...teamMembers, { name: '', roles: [] }]);
  };

  const handleNameChange = (index, value) => {
    const updated = [...teamMembers];
    updated[index].name = value;
    setTeamMembers(updated);
  };

  const handleRoleToggle = (index, roleName) => {
    const updated = [...teamMembers];
    const rolesArray = updated[index].roles || [];
    
    if (rolesArray.includes(roleName)) {
      updated[index].roles = rolesArray.filter(r => r !== roleName);
    } else {
      updated[index].roles = [...rolesArray, roleName];
    }
    
    setTeamMembers(updated);
  };

  return (
    <div className="card" style={{ marginBottom: '1.5rem' }}>
      <h3 style={{ marginBottom: '0.5rem' }}>Team Members</h3>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1rem' }}>
        Add your team. <strong style={{ color: 'var(--primary)' }}>As a Leader, you can add yourself here too!</strong> Choose multiple roles per person if needed.
      </p>

      {teamMembers.map((member, index) => (
        <div key={index} style={{ padding: '1rem', border: '1px solid var(--border)', borderRadius: '0.5rem', marginBottom: '1rem', backgroundColor: 'rgba(255,255,255,0.02)' }}>
          <input 
            className="input-field" 
            placeholder="Member Name (e.g. Albus)" 
            value={member.name}
            onChange={e => handleNameChange(index, e.target.value)}
            style={{ marginBottom: '0.75rem' }}
            required
          />
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            {AVAILABLE_ROLES.map(role => (
              <label key={role} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.875rem', cursor: 'pointer' }}>
                <input 
                  type="checkbox" 
                  checked={(member.roles || []).includes(role)}
                  onChange={() => handleRoleToggle(index, role)}
                />
                {role}
              </label>
            ))}
          </div>
        </div>
      ))}
      <button type="button" onClick={handleAddMember} className="btn btn-secondary" style={{ width: '100%' }}>
        + Add Team Member
      </button>
    </div>
  );
}
