// Select HTML elements
const searchForm = document.getElementById("searchForm");
const usernameInput = document.getElementById("username");
const message = document.getElementById("message");
const profile = document.getElementById("profile");
const repositories = document.getElementById("repositories");
const repoSection = document.getElementById("repoSection");
const sortRepos = document.getElementById("sortRepos");

// Store repositories for sorting
let allRepositories = [];

// GitHub Profile Finder class
class GitHubFinder {
  // Fetch GitHub data
  async getUser(username) {
    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}`,
    );

    if (!response.ok) {
      throw new Error(
        response.status === 404
          ? "GitHub user not found!"
          : "Unable to fetch profile. Please try again.",
      );
    }

    return await response.json();
  }

  // Fetch repositories
  async getRepositories(username) {
    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=100`,
    );

    if (!response.ok) {
      throw new Error("Unable to fetch repositories.");
    }

    return await response.json();
  }

  // Display profile
  displayProfile(user) {
    profile.innerHTML = "";

    const card = document.createElement("div");
    card.className = "profile-card";

    const image = document.createElement("img");
    image.src = user.avatar_url;
    image.alt = `${user.login}'s profile picture`;

    const name = document.createElement("h2");
    name.textContent = user.name || user.login;

    const username = document.createElement("p");
    username.textContent = `@${user.login}`;

    const bio = document.createElement("p");
    bio.textContent = user.bio || "No bio available.";

    const stats = document.createElement("div");
    stats.className = "stats";

    const statsData = [
      ["Repositories", user.public_repos],
      ["Followers", user.followers],
      ["Following", user.following],
    ];

    statsData.forEach(([label, value]) => {
      const item = document.createElement("p");
      item.innerHTML = `<strong>${value}</strong><br>${label}`;
      stats.appendChild(item);
    });

    const link = document.createElement("a");
    link.href = user.html_url;
    link.textContent = "View GitHub Profile ↗";
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    card.append(image, name, username, bio, stats, link);

    profile.appendChild(card);
  }

  // Display repositories
  displayRepositories(repos) {
    repositories.innerHTML = "";

    if (repos.length === 0) {
      repositories.textContent = "No public repositories found.";
      return;
    }

    repos.forEach((repo) => {
      const card = document.createElement("div");
      card.className = "repo-card";

      const title = document.createElement("h3");

      const link = document.createElement("a");
      link.href = repo.html_url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = repo.name;

      title.appendChild(link);

      const description = document.createElement("p");
      description.textContent = repo.description || "No description available.";

      const language = document.createElement("span");
      language.className = "language-badge";
      language.textContent = repo.language || "Not specified";

      const meta = document.createElement("div");
      meta.className = "repo-meta";

      const stars = document.createElement("span");
      stars.textContent = `⭐ ${repo.stargazers_count} Stars`;

      const forks = document.createElement("span");
      forks.textContent = `⑂ ${repo.forks_count} Forks`;

      meta.append(stars, forks);

      card.append(title, description, language, meta);

      repositories.appendChild(card);
    });
  }
}

// Create object
const github = new GitHubFinder();

// Search form event
searchForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const username = usernameInput.value.trim();

  if (!username) {
    message.textContent = "Please enter a username.";
    return;
  }

  try {
    message.textContent = "Loading GitHub profile...";
    profile.innerHTML = "";
    repositories.innerHTML = "";
    repoSection.hidden = true;
    allRepositories = [];

    // Fetch profile
    const user = await github.getUser(username);

    // Fetch repositories
    const repos = await github.getRepositories(username);

    // Display results
    github.displayProfile(user);

    allRepositories = repos;

    github.displayRepositories(allRepositories);

    repoSection.hidden = false;

    message.textContent = "Profile loaded successfully!";
  } catch (error) {
    message.textContent = error.message;
  }
});

// Repository sorting
sortRepos.addEventListener("change", function () {
  let sortedRepos = [...allRepositories];

  if (sortRepos.value === "stars") {
    sortedRepos.sort((a, b) => b.stargazers_count - a.stargazers_count);
  } else if (sortRepos.value === "updated") {
    sortedRepos.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
  } else if (sortRepos.value === "name") {
    sortedRepos.sort((a, b) => a.name.localeCompare(b.name));
  }

  github.displayRepositories(sortedRepos);
});
