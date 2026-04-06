import React from 'react';

export default function ProjectForm({ projectData, setProjectData }) {
  return (
    <div className="card" style={{ marginBottom: '1.5rem' }}>
      <h3>Project Details</h3>
      <label style={{ display: 'block', marginTop: '1rem', fontWeight: 500 }}>Project Name</label>
      <input 
        className="input-field" 
        value={projectData.projectName} 
        onChange={e => setProjectData({...projectData, projectName: e.target.value})}
        required
      />
      <label style={{ display: 'block', marginTop: '1rem', fontWeight: 500 }}>Project Idea</label>
      <textarea 
        className="input-field" 
        rows="4"
        value={projectData.projectIdea}
        onChange={e => setProjectData({...projectData, projectIdea: e.target.value})}
        required
      ></textarea>
    </div>
  );
}
