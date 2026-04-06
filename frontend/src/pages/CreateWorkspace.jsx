import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ProjectForm from '../components/ProjectForm';
import TeamForm from '../components/TeamForm';
import LoadingScreen from '../components/LoadingScreen';
import { generatePlan, enhanceIdea } from '../services/api';

export default function CreateWorkspace({ setActiveProjectName }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  
  // State: 'editing' | 'reviewing_prompt'
  const [flowState, setFlowState] = useState('editing');

  const [projectData, setProjectData] = useState({
    projectName: '',
    projectIdea: ''
  });

  const [teamMembers, setTeamMembers] = useState([
    { name: '', roles: ['Frontend'] }
  ]);

  const handleEnhanceIdea = async () => {
    if (!projectData.projectName || !projectData.projectIdea) {
      setErrorMsg("Please fill out the project name and brief idea.");
      return;
    }
    
    setLoading(true);
    setErrorMsg("");
    
    try {
      const res = await enhanceIdea(projectData.projectIdea);
      // Overwrite local input state with Gemini's detailed prompt
      setProjectData({ ...projectData, projectIdea: res.enhancedIdea });
      setFlowState('reviewing_prompt');
      setLoading(false);
    } catch (error) {
      console.error("Enhancement failed:", error);
      setErrorMsg(error.message);
      setLoading(false);
    }
  };

  const handleGenerateFinal = async () => {
    setLoading(true);
    setErrorMsg("");
    
    try {
      await generatePlan({
        projectName: projectData.projectName,
        projectIdea: projectData.projectIdea, // the detailed prompt approved by user
        teamRoles: teamMembers
      });
      
      setActiveProjectName(projectData.projectName);
      setLoading(false);
      navigate('/leader-dashboard');
    } catch (error) {
      console.error("Failed to generate final plan:", error);
      setErrorMsg(error.message);
      setLoading(false);
    }
  };

  if (loading) return <LoadingScreen />;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h2 style={{ marginBottom: '0.25rem', color: 'var(--text-main)' }}>Launch CollabSpace</h2>
      <p style={{ marginBottom: '1.5rem', color: 'var(--text-muted)' }}>Describe your vision, and AI will do the heavy lifting.</p>
      
      {errorMsg && <div style={{ padding: '1rem', backgroundColor: 'var(--danger)', color: 'white', borderRadius: '0.5rem', marginBottom: '1rem' }}>{errorMsg}</div>}
      
      {flowState === 'editing' && (
        <>
          <ProjectForm projectData={projectData} setProjectData={setProjectData} />
          <TeamForm teamMembers={teamMembers} setTeamMembers={setTeamMembers} />
          
          <button className="btn" onClick={handleEnhanceIdea} style={{ width: '100%', padding: '1rem', fontSize: '1.125rem' }}>
            Step 1: Enhance Idea via AI
          </button>
        </>
      )}

      {flowState === 'reviewing_prompt' && (
        <div className="card">
          <h3 style={{ color: 'var(--primary)', marginBottom: '1rem' }}>Review Enhanced Project Scope</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
            Gemini has rewritten your brief idea into a comprehensive project spec. Feel free to edit it below before generating the final roadmap!
          </p>

          <textarea 
            className="input-field" 
            style={{ minHeight: '250px', fontSize: '0.9rem', lineHeight: '1.5' }}
            value={projectData.projectIdea}
            onChange={(e) => setProjectData({...projectData, projectIdea: e.target.value})}
          />

          <div style={{ display: 'flex', gap: '1rem' }}>
            <button className="btn btn-secondary" onClick={() => setFlowState('editing')} style={{ flex: 1 }}>
              Back to Team Setup
            </button>
            <button className="btn" onClick={handleGenerateFinal} style={{ flex: 2 }}>
              Satisfied? Generate Final Dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
