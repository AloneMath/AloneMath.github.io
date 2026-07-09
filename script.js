const projectGrid = document.getElementById("project-grid");

function formatDate(dateString) {
  if (!dateString) return "Unknown";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}

function renderProjectCard(repo) {
  const desc = repo.description || "No description provided.";
  const language = repo.language || "Mixed";
  const stars = typeof repo.stargazers_count === "number" ? repo.stargazers_count : 0;
  const updated = formatDate(repo.pushed_at);

  return `
    <article class="project-card">
      <h3><a href="${repo.html_url}" target="_blank" rel="noopener noreferrer">${repo.name}</a></h3>
      <p>${desc}</p>
      <div class="project-meta">
        <span>${language}</span>
        <span>Stars ${stars}</span>
        <span>Updated ${updated}</span>
      </div>
    </article>
  `;
}

async function loadProjects() {
  if (!projectGrid) return;

  try {
    const response = await fetch("https://api.github.com/users/AloneMath/repos?sort=updated&per_page=6", {
      headers: {
        Accept: "application/vnd.github+json"
      }
    });

    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.status}`);
    }

    const repos = await response.json();
    const visibleRepos = repos
      .filter((repo) => !repo.fork)
      .slice(0, 6);

    if (visibleRepos.length === 0) {
      projectGrid.innerHTML = '<article class="project-card project-placeholder">No public repositories found yet.</article>';
      return;
    }

    projectGrid.innerHTML = visibleRepos.map(renderProjectCard).join("");
  } catch (error) {
    projectGrid.innerHTML = `
      <article class="project-card project-placeholder">
        Unable to load repositories right now. Visit
        <a href="https://github.com/AloneMath" target="_blank" rel="noopener noreferrer">github.com/AloneMath</a>.
      </article>
    `;
  }
}

loadProjects();
