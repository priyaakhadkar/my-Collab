import React, { useState } from 'react';

export default function TaskList({ title, tasks, onUpdateTask, isLeader }) {
  if (!tasks || tasks.length === 0) return null;

  const [expandedTaskId, setExpandedTaskId] = useState(null);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed': return 'var(--success)';
      case 'In Progress': return 'var(--primary)';
      case 'Blocked': return 'var(--danger)';
      default: return 'var(--pending)';
    }
  };

  const toggleExpand = (taskId) => {
    setExpandedTaskId(expandedTaskId === taskId ? null : taskId);
  };

  return (
    <div style={{ marginBottom: '1.5rem' }}>
      <h3 style={{ marginBottom: '1rem', color: 'var(--text-main)', borderBottom: '1px solid var(--border)', paddingBottom: '0.25rem' }}>{title}</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {tasks.map(task => {
          const isExpanded = expandedTaskId === task.id;
          
          return (
            <div 
              key={task.id} 
              style={{
                backgroundColor: 'rgba(255,255,255,0.02)',
                border: `1px solid ${isExpanded ? 'var(--primary)' : 'var(--border)'}`,
                borderRadius: '0.5rem',
                overflow: 'hidden',
                transition: 'border-color 0.2s ease'
              }}
            >
              {/* ACCORDION HEADER (Always visible) */}
              <div 
                onClick={() => toggleExpand(task.id)}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '1rem',
                  cursor: 'pointer',
                  backgroundColor: isExpanded ? 'rgba(59, 130, 246, 0.05)' : 'transparent'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: getStatusColor(task.status) }}></div>
                  <strong style={{ fontSize: '1rem', color: 'var(--text-main)' }}>{task.task_title || task.task_name}</strong>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                   {task.deadline && <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Due: {task.deadline}</span>}
                   <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{isExpanded ? '▲' : '▼'}</span>
                </div>
              </div>

              {/* ACCORDION CONTENT (Expanded details) */}
              {isExpanded && (
                <div style={{ padding: '1rem', borderTop: '1px solid var(--border)', backgroundColor: 'rgba(0,0,0,0.1)' }}>
                  
                  <div style={{ marginBottom: '1.25rem' }}>
                    <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', whiteSpace: 'pre-wrap' }}>{task.task_details}</p>
                  </div>

                  {task.resources && (
                    <div style={{ marginBottom: '1.25rem', padding: '0.75rem', backgroundColor: 'rgba(59, 130, 246, 0.1)', borderRadius: '0.25rem', borderLeft: '3px solid var(--primary)' }}>
                      <strong style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.25rem', color: 'var(--primary)' }}>Resources / Hints</strong>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{task.resources}</span>
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>STATUS</label>
                      <select 
                        value={task.status} 
                        onChange={(e) => onUpdateTask(task.id, { status: e.target.value })}
                        className="input-field"
                        style={{ padding: '0.4rem', marginBottom: '0', width: '140px', fontSize: '0.85rem' }}
                      >
                        <option>Pending</option>
                        <option>In Progress</option>
                        <option>Blocked</option>
                        <option>Completed</option>
                      </select>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>DEADLINE</label>
                      <input 
                        type="date" 
                        value={task.deadline || ''} 
                        onChange={(e) => onUpdateTask(task.id, { deadline: e.target.value })}
                        className="input-field"
                        style={{ padding: '0.4rem', marginBottom: '0', fontSize: '0.85rem' }}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
