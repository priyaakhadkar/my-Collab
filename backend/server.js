const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./database');
const { GoogleGenAI } = require('@google/genai');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Initialize Gemini with the User's API Key
const ai = new GoogleGenAI({ apiKey: "AIzaSyAWbEEYOTYnSpGviXhexs6n8scxo_WpJBw" });

app.post('/enhance-idea', async (req, res) => {
  const { projectIdea } = req.body;
  if (!projectIdea) return res.status(400).json({ error: "Idea required" });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `You are an expert product manager. Expand the following brief project idea into a professional, comprehensive app specification prompt that includes core technical goals, intended audience, and a strong product vision. Returning ONLY the raw text description.\n\nIdea: ${projectIdea}`
    });
    res.status(200).json({ enhancedIdea: response.text });
  } catch(e) {
    console.error("Enhance failed:", e);
    res.status(500).json({ error: "Failed to enhance idea." });
  }
});

app.post('/generate-plan', async (req, res) => {
  const { projectName, projectIdea, teamRoles } = req.body;

  try {
    // teamRoles format is now: { name: 'Kabir', roles: ['Frontend', 'Backend'] }
    let uniqueRolesSet = new Set();
    teamRoles.forEach(member => {
      if(member.roles && member.roles.length) {
        member.roles.forEach(r => uniqueRolesSet.add(r));
      }
    });
    const roleNames = Array.from(uniqueRolesSet);
    
    const prompt = `
      Act as an expert software project manager mapping out MVP tasks for a student team.
      Project Name: ${projectName}
      Project Idea: ${projectIdea}
      Available Roles: ${roleNames.join(', ')}
      
      Generate a comprehensive execution plan. Break down the project into granular tasks strictly assigned to the 'Available Roles' provided above.
      For each role, provide 3 to 5 tasks. Each task MUST have a clear 'title', detailed implementation 'details', and 'resources' containing useful documentation links or starting points.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            "summary": { type: "STRING", description: "High level project summary." },
            "features": { type: "ARRAY", items: { type: "STRING" }, description: "Core feature list." },
            "tasksArray": {
              type: "ARRAY",
              items: {
                type: "OBJECT",
                properties: {
                  "role": { type: "STRING", description: "The role name (e.g. frontend, backend). Must match one of the available roles." },
                  "assignments": {
                    type: "ARRAY",
                    items: {
                      type: "OBJECT",
                      properties: {
                        "title": { type: "STRING", description: "Short title of the task." },
                        "details": { type: "STRING", description: "Technical implementation details." },
                        "resources": { type: "STRING", description: "Suggested links, documentation, or tips to complete this task successfully." }
                      }
                    }
                  }
                }
              }
            },
            "workflow": { type: "ARRAY", items: { type: "STRING" }, description: "Chronological steps." },
            "risks": { type: "ARRAY", items: { type: "STRING" }, description: "Main challenges." },
            "suggestions": { type: "ARRAY", items: { type: "STRING" }, description: "Bonus scope enhancements." }
          },
          required: ["summary", "features", "tasksArray", "workflow", "risks", "suggestions"]
        }
      }
    });

    let rawText = response.text.trim();
    if (rawText.startsWith('```json')) rawText = rawText.substring(7);
    else if (rawText.startsWith('```')) rawText = rawText.substring(3);
    if (rawText.endsWith('```')) rawText = rawText.substring(0, rawText.length - 3);

    const parsedResponse = JSON.parse(rawText.trim());

    // Convert the tasksArray back to the dictionary mapping format the DB expects
    const dynamicTasks = {};
    parsedResponse.tasksArray.forEach(roleGroup => {
       const key = roleGroup.role.toLowerCase();
       dynamicTasks[key] = roleGroup.assignments;
    });

    db.run(`INSERT INTO PROJECT (project_name, project_description, summary, features, workflow, risks, suggestions) VALUES (?, ?, ?, ?, ?, ?, ?)`, 
      [ 
        projectName, 
        projectIdea, 
        parsedResponse.summary,
        JSON.stringify(parsedResponse.features),
        JSON.stringify(parsedResponse.workflow),
        JSON.stringify(parsedResponse.risks),
        JSON.stringify(parsedResponse.suggestions)
      ], 
      function(err) {
        if (err) return res.status(500).json({ error: "Failed to create project: " + err.message });
        const projectId = this.lastID;

        if (teamRoles && teamRoles.length > 0) {
          teamRoles.forEach(member => {
            const roleStr = member.roles ? member.roles.join(', ') : 'Member';
            db.run(`INSERT INTO TEAM_MEMBER (project_id, member_name, role) VALUES (?, ?, ?)`, [projectId, member.name, roleStr]);
          });
        }

        Object.keys(dynamicTasks).forEach(role => {
          dynamicTasks[role].forEach(taskObj => {
            db.run(`INSERT INTO TASK (project_id, role, task_title, task_details, resources, status, deadline) VALUES (?, ?, ?, ?, ?, 'Pending', '')`, 
              [projectId, role, taskObj.title, taskObj.details, taskObj.resources]);
          });
        });

        res.status(200).json({ message: "Workspace populated by Gemini successfully", projectId });
    });

  } catch (error) {
    console.error("Gemini Failure:", error);
    res.status(500).json({ error: "Failed to communicate with AI model accurately: " + error.message });
  }
});

app.get('/workspace/:project_name', (req, res) => {
  const { project_name } = req.params;
  
  db.get(`SELECT * FROM PROJECT WHERE project_name = ?`, [project_name], (err, project) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!project) return res.status(404).json({ error: "Project not found" });

    db.all(`SELECT * FROM TEAM_MEMBER WHERE project_id = ?`, [project.id], (err, members) => {
      if (err) return res.status(500).json({ error: err.message });

      db.all(`SELECT * FROM TASK WHERE project_id = ?`, [project.id], (err, tasksRecords) => {
        if (err) return res.status(500).json({ error: err.message });

        const groupedTasks = {};
        tasksRecords.forEach(t => {
          const r = t.role.toLowerCase();
          if (!groupedTasks[r]) groupedTasks[r] = [];
          groupedTasks[r].push(t);
        });

        const fullWorkspaceData = {
          projectId: project.id,
          projectName: project.project_name,
          projectDescription: project.project_description,
          summary: project.summary,
          features: JSON.parse(project.features || "[]"),
          workflow: JSON.parse(project.workflow || "[]"),
          risks: JSON.parse(project.risks || "[]"),
          suggestions: JSON.parse(project.suggestions || "[]"),
          teamMembers: members,
          tasks: groupedTasks,
          flatTasks: tasksRecords
        };

        res.status(200).json(fullWorkspaceData);
      });
    });
  });
});

app.put('/task/:id', (req, res) => {
  const { id } = req.params;
  const { status, deadline } = req.body;
  
  let updateParts = [];
  let params = [];
  if (status !== undefined) {
    updateParts.push('status = ?');
    params.push(status);
  }
  if (deadline !== undefined) {
    updateParts.push('deadline = ?');
    params.push(deadline);
  }
  
  if (updateParts.length === 0) return res.status(400).json({ error: "Nothing to update" });
  params.push(id);

  db.run(`UPDATE TASK SET ${updateParts.join(', ')} WHERE id = ?`, params, function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.status(200).json({ success: true });
  });
});

const PORT = 8080;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT} (Powered by Gemini)`);
});
