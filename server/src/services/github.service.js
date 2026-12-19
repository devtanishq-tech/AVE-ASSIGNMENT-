import { fallbackProjects } from "../models/profile.model.js";

const TTL_MS = 10 * 60 * 1000;
let cachedProjects = null;
let cachedAt = 0;

export async function getProjects() {
  if (cachedProjects && Date.now() - cachedAt < TTL_MS) {
    return { projects: cachedProjects, source: "cache" };
  }

  const username = process.env.GITHUB_USERNAME || "placeholder";
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "profile-card-app",
  };
  if (process.env.GITHUB_TOKEN)
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=6&type=owner`,
      { headers, signal: controller.signal },
    );
    if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
    const repos = await response.json();
    if (!Array.isArray(repos)) throw new Error("Unexpected GitHub response");
    const projects = repos
      .filter((repo) => !repo.fork)
      .map((repo) => ({
        id: repo.id,
        name: repo.name,
        description: repo.description,
        language: repo.language,
        stars: repo.stargazers_count,
        url: repo.html_url,
      }));
    cachedProjects = projects;
    cachedAt = Date.now();
    return { projects, source: "live" };
  } catch {
    if (cachedProjects) return { projects: cachedProjects, source: "cache" };
    return { projects: fallbackProjects, source: "fallback" };
  } finally {
    clearTimeout(timeout);
  }
}
