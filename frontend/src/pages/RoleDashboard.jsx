import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TaskList from '../components/TaskList';
import { fetchWorkspace, updateTask } from '../services/api';

export default function RoleDashboard({ projectName, currentUser }) {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser || !projectName) {
      navigate('/entry');
      return;
    }
    loadData();
  }, [projectName, currentUser]);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetchWorkspace(projectName);
      setData(res);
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

  if (!currentUser) return null;
  if (loading) return <div style={{ textAlign: 'center', marginTop: '10vh' }}>Loading Dashboard...</div>;
  if (!data) return null;

  const roleKey = currentUser.role.toLowerCase();
  const roleTasks = data.tasks[roleKey] || [];

  return (
    <div>
      <h1 style={{ color: 'var(--text-main)', marginBottom: '0.25rem' }}>{currentUser.role} Dashboard</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Welcome {currentUser.name}. Read your detailed assignments below and update their status as you progress.</p>

      <div className="card" style={{ maxWidth: '800px' }}>
        <TaskList 
          title={`Your Assignments (${roleTasks.length})`} 
          tasks={roleTasks} 
          onUpdateTask={handleUpdateTask}
          isLeader={false} 
        />
      </div>
    </div>
  );
}
