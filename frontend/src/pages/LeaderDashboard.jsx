import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TaskList from '../components/TaskList';
import { fetchWorkspace, updateTask } from '../services/api';

export default function LeaderDashboard({ projectName }) {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(null);

  useEffect(() => {
    if (!projectName) {
      navigate('/entry');
      return;
    }
    loadData();
  }, [projectName]);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetchWorkspace(projectName);
      setData(res);
      const roles = Object.keys(res.tasks || {});
      if (roles.length > 0 && !activeTab) {
        setActiveTab(roles[0]); // default to first role
      }
    } catch (e) {
      console.error(e);
      alert("Failed to load workspace.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateTask = async (taskId, updates) => {
    try {
      await updateTask(taskId, updates);
      loadData();
    } catch (e) {
      alert("Failed to update task: " + e.message);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', marginTop: '10vh' }}>Loading Dashboard...</div>;
  if (!data) return null;

  const { summary, features, tasks, flatTasks, workflow, risks, suggestions, teamMembers } = data;
  const allRoles = Object.keys(tasks);

  // Overall Progress
  const totalTasks = flatTasks.length;
  const completedTasks = flatTasks.filter(t => t.status === 'Completed').length;
  const overallProgress = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  // Role Progress Map
  const roleProgress = {};
  allRoles.forEach(role => {
    const rTasks = tasks[role];
    const rTotal = rTasks.length;
    const rCompleted = rTasks.filter(t => t.status === 'Completed').length;
    roleProgress[role] = rTotal === 0 ? 0 : Math.round((rCompleted / rTotal) * 100);
  });

  return (
    <div>
      <h1 style={{ color: 'var(--text-main)', marginBottom: '0.5rem' }}>{data.projectName} - Command Center</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Monitor overarching project structure, assign deadlines, and track granular readiness.</p>

      {/* Progress Tracking Section */}
      <div className="card" style={{ marginBottom: '2rem', borderTop: '4px solid var(--primary)' }}>
        <h2 style={{ color: 'var(--primary)', marginBottom: '1rem' }}>WORKFLOW READINESS</h2>
        
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontWeight: 600 }}>
            <span>OVERALL PROJECT COMPLETION</span>
            <span style={{ color: 'var(--primary)' }}>{overallProgress}%</span>
          </div>
          <div style={{ width: '100%', backgroundColor: '#1e293b', height: '1.25rem', borderRadius: '0.625rem', overflow: 'hidden', border: '1px solid var(--border)' }}>
            <div style={{ width: `${overallProgress}%`, backgroundImage: 'linear-gradient(90deg, #3b82f6, #10b981)', height: '100%', transition: 'width 0.5s ease-in-out' }}></div>
          </div>
        </div>

        <h3 style={{ color: 'var(--text-muted)', marginBottom: '1rem', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>TEAMMATE PROGRESS TRACKER</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
          {allRoles.map(role => (
             <div key={role} style={{ flex: '1 1 200px', backgroundColor: '#0f172a', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', fontWeight: 600, fontSize: '0.85rem', textTransform: 'uppercase' }}>
                  <span style={{ color: 'var(--text-main)' }}>{role}</span>
                  <span style={{ color: roleProgress[role] === 100 ? 'var(--success)' : 'var(--text-muted)' }}>{roleProgress[role]}%</span>
                </div>
                <div style={{ width: '100%', backgroundColor: '#1e293b', height: '0.5rem', borderRadius: '0.25rem', overflow: 'hidden' }}>
                  <div style={{ width: `${roleProgress[role]}%`, backgroundColor: roleProgress[role] === 100 ? 'var(--success)' : 'var(--primary)', height: '100%', transition: 'width 0.4s ease-out' }}></div>
                </div>
             </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem', marginBottom: '2rem' }}>
        <div className="card">
          <h2 style={{ marginBottom: '1rem' }}>PROJECT SUMMARY & SCOPE</h2>
          <p style={{ color: 'var(--text-muted)', lineHeight: '1.7' }}>{summary}</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        {/* LEFT COLUMN - ROLE TABS & ACCORDION TASKS */}
        <div>
          <div className="tabs" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', backgroundColor: 'transparent', border: 'none', padding: 0 }}>
            {allRoles.map(role => (
              <button 
                key={role}
                onClick={() => setActiveTab(role)}
                style={{
                  padding: '0.75rem 1.5rem',
                  backgroundColor: activeTab === role ? 'var(--primary)' : 'var(--card-bg)',
                  color: activeTab === role ? 'white' : 'var(--text-muted)',
                  border: activeTab === role ? 'none' : '1px solid var(--border)',
                  borderRadius: '0.5rem',
                  cursor: 'pointer',
                  fontWeight: 600,
                  transition: 'all 0.2s'
                }}
              >
                {role.charAt(0).toUpperCase() + role.slice(1)}
              </button>
            ))}
          </div>

          <div className="card" style={{ marginTop: '1rem' }}>
             {activeTab && tasks[activeTab] ? (
                <TaskList 
                  title={`${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Assigned Tasks`} 
                  tasks={tasks[activeTab]} 
                  onUpdateTask={handleUpdateTask}
                  isLeader={true}
                />
             ) : (
               <p style={{ color: 'var(--text-muted)' }}>Select a role tab above to view specific tasks.</p>
             )}
          </div>
        </div>

        {/* RIGHT COLUMN - METADATA */}
        <div>
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>TEAM MEMBERS</h2>
            <ul style={{ listStyleType: 'none', padding: 0 }}>
               {teamMembers.length === 0 && <li style={{ color: 'var(--text-muted)' }}>No members explicitly added.</li>}
               {teamMembers.map((member, idx) => (
                <li key={idx} style={{ marginBottom: '0.5rem', padding: '0.75rem', backgroundColor: '#0f172a', border: '1px solid var(--border)', borderRadius: '4px', display: 'flex', justifyContent: 'space-between' }}>
                  <strong>{member.member_name}</strong> 
                  <span style={{ color: 'var(--primary)', fontSize: '0.85rem' }}>{member.role || 'Member'}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h2>FEATURES</h2>
            <ul style={{ marginLeft: '1.5rem', marginTop: '0.5rem', color: 'var(--text-muted)' }}>
              {features.map((feature, idx) => (
                <li key={idx} style={{ marginBottom: '0.25rem' }}>{feature}</li>
              ))}
            </ul>
          </div>

          <div className="card" style={{ marginBottom: '1.5rem', borderLeft: '3px solid var(--danger)' }}>
            <h2 style={{ color: 'var(--danger)' }}>RISKS</h2>
            <ul style={{ marginLeft: '1.5rem', marginTop: '0.5rem', color: 'var(--text-muted)' }}>
              {risks.map((risk, idx) => (
                <li key={idx} style={{ marginBottom: '0.25rem' }}>{risk}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
