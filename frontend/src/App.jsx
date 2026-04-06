import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing';
import WorkspaceEntry from './pages/WorkspaceEntry';
import CreateWorkspace from './pages/CreateWorkspace';
import LeaderDashboard from './pages/LeaderDashboard';
import RoleDashboard from './pages/RoleDashboard';
import Navbar from './components/Navbar';

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [activeProjectName, setActiveProjectName] = useState("");

  return (
    <Router>
      <Navbar currentUser={currentUser} />
      <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route 
            path="/entry" 
            element={<WorkspaceEntry setCurrentUser={setCurrentUser} setActiveProjectName={setActiveProjectName} />} 
          />
          <Route 
            path="/create-workspace" 
            element={<CreateWorkspace setActiveProjectName={setActiveProjectName} />} 
          />
          <Route 
            path="/leader-dashboard" 
            element={<LeaderDashboard projectName={activeProjectName} />} 
          />
          <Route 
            path="/role-dashboard" 
            element={<RoleDashboard projectName={activeProjectName} currentUser={currentUser} />} 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
