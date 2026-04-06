export const generatePlan = async (data) => {
  const response = await fetch("http://localhost:8080/generate-plan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || "Failed to generate plan");
  }
  return response.json();
};

export const fetchWorkspace = async (projectName) => {
  const response = await fetch(`http://localhost:8080/workspace/${encodeURIComponent(projectName)}`);
  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || "Failed to fetch workspace");
  }
  return response.json();
};

export const updateTask = async (taskId, data) => {
  const response = await fetch(`http://localhost:8080/task/${taskId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || "Failed to update task");
  }
  return response.json();
};

export const enhanceIdea = async (projectIdea) => {
  const response = await fetch("http://localhost:8080/enhance-idea", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ projectIdea })
  });
  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || "Failed to enhance idea");
  }
  return response.json();
};
