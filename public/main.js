document.addEventListener('DOMContentLoaded', () => {
  const agentsList = document.getElementById('agents-list');
  const launchAgentForm = document.getElementById('launch-agent-form');
  const repoUrlInput = document.getElementById('repo-url');
  const promptInput = document.getElementById('prompt');

  const API_URL = '/api';

  const fetchAgents = async () => {
    try {
      const response = await fetch(`${API_URL}/agents`);
      const data = await response.json();
      renderAgents(data.agents);
    } catch (error) {
      console.error('Error fetching agents:', error);
    }
  };

  const renderAgents = (agents) => {
    agentsList.innerHTML = '';
    if (!agents || agents.length === 0) {
      agentsList.innerHTML = '<li>No agents found.</li>';
      return;
    }
    agents.forEach(agent => {
      const agentItem = document.createElement('li');
      agentItem.className = 'agent';
      agentItem.innerHTML = `
        <h3>${agent.name}</h3>
        <p><strong>ID:</strong> ${agent.id}</p>
        <p><strong>Status:</strong> ${agent.status}</p>
        <p><strong>Repository:</strong> <a href="${agent.source.repository}" target="_blank">${agent.source.repository}</a></p>
        <p><strong>Summary:</strong> ${agent.summary || 'Not available'}</p>
        <button class="delete-agent-btn" data-id="${agent.id}">Delete</button>
      `;
      agentsList.appendChild(agentItem);
    });
  };

  const launchAgent = async (e) => {
    e.preventDefault();
    const repository = repoUrlInput.value;
    const prompt = promptInput.value;

    try {
      await fetch(`${API_URL}/agents`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ repository, prompt }),
      });
      repoUrlInput.value = '';
      promptInput.value = '';
      fetchAgents();
    } catch (error) {
      console.error('Error launching agent:', error);
    }
  };

  const deleteAgent = async (e) => {
    if (e.target.classList.contains('delete-agent-btn')) {
      const agentId = e.target.dataset.id;
      try {
        await fetch(`${API_URL}/agents/${agentId}`, {
          method: 'DELETE',
        });
        fetchAgents();
      } catch (error) {
        console.error('Error deleting agent:', error);
      }
    }
  };

  launchAgentForm.addEventListener('submit', launchAgent);
  agentsList.addEventListener('click', deleteAgent);

  fetchAgents();
});
