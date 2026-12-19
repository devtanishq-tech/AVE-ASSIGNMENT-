import { useEffect, useState } from "react";

const skills = ["React", "Node.js / Express", "LangChain"];

function ThemeToggle() {
  const [theme, setTheme] = useState(
    () => document.documentElement.dataset.theme || "light",
  );
  function toggle() {
    const next = theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("theme", next);
    setTheme(next);
  }
  return (
    <button
      className="theme-toggle"
      type="button"
      onClick={toggle}
      aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
      aria-pressed={theme === "dark"}
    >
      <span className="theme-icon sun" aria-hidden="true">
        ☼
      </span>
      <span className="theme-icon moon" aria-hidden="true">
        ☾
      </span>
      <span className="toggle-thumb" />
    </button>
  );
}

function ProjectSkeleton() {
  return (
    <div className="project skeleton" aria-hidden="true">
      <span />
      <span />
      <span />
    </div>
  );
}

export default function App() {
  const [profile, setProfile] = useState(null);
  const [projects, setProjects] = useState(null);
  const [error, setError] = useState(false);

  //======================44
  const recipientEmail =
    profile?.links?.email || "tanishq.jaiswal.dev@gmail.com";
  const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    recipientEmail,
  )}`;

  //=========================//

  async function load() {
    setError(false);
    setProjects(null);
    try {
      const [profileResponse, projectsResponse] = await Promise.all([
        fetch("/api/profile"),
        fetch("/api/projects"),
      ]);
      if (!profileResponse.ok || !projectsResponse.ok)
        throw new Error("Could not load profile");
      setProfile(await profileResponse.json());
      setProjects(await projectsResponse.json());
    } catch {
      setError(true);
    }
  }

  useEffect(() => {
    load();
  }, []);
  const sourceLabel =
    { live: "Live", cache: "Cached", fallback: "Offline fallback" }[
      projects?.source
    ] || "Projects";

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="wordmark" href="#top" aria-label="Tanishq home">
          t.
        </a>
        <span className="availability">
          <i /> Available for opportunities
        </span>
        <ThemeToggle />
      </header>
      <div className="content" id="top">
        <section className="profile-card" aria-label="Profile">
          <div className="profile-topline">
            <span>PROFILE / 01</span>
            <span className="location">✳ &nbsp;Building thoughtful things</span>
          </div>
          <div className="avatar-wrap">
            {profile?.avatar ? (
              <img
                className="avatar"
                src={profile.avatar}
                alt={`${profile.name} profile`}
              />
            ) : (
              <div
                className="avatar initials"
                aria-label={
                  profile ? `${profile.name} initials` : "Profile avatar"
                }
              >
                {profile?.initials || "T"}
              </div>
            )}
            <span className="avatar-status" />
          </div>
          <p className="eyebrow">HELLO, I’M</p>
          <h1>
            {profile?.name || "Tanishq"}
            <span className="period">.</span>
          </h1>
          <p className="role">{profile?.role || "Full Stack AI Engineer"}</p>
          <p className="bio">
            {profile?.bio ||
              "I build useful digital experiences at the intersection of thoughtful engineering and AI."}
          </p>
          <div className="skills" aria-label="Technical skills">
            {(profile?.skills || skills).map((skill) => (
              <span className="skill-chip" key={skill}>
                {skill}
              </span>
            ))}
          </div>
          <div className="card-footer">
            <span className="eyebrow">FIND ME ON</span>
            <nav className="links" aria-label="Profile links">
              <a
                href={profile?.links?.github || "https://github.com"}
                target="_blank"
                rel="noreferrer"
              >
                GitHub <span>↗</span>
              </a>
              <a
                href={profile?.links?.linkedin || "https://linkedin.com"}
                target="_blank"
                rel="noreferrer"
              >
                LinkedIn <span>↗</span>
              </a>
              <a href={gmailComposeUrl} target="_blank" rel="noreferrer">
                Email <span>↗</span>
              </a>
            </nav>
          </div>
        </section>

        <section className="projects-section" aria-labelledby="projects-title">
          <div className="section-heading">
            <div>
              <p className="eyebrow">A FEW THINGS I’VE MADE</p>
              <h2 id="projects-title">
                Selected projects<span className="period">.</span>
              </h2>
            </div>
            <span className={`source-badge ${projects?.source || ""}`}>
              <i />
              {sourceLabel}
            </span>
          </div>
          {error && (
            <div className="error-state" role="alert">
              <span>Couldn’t reach your projects just now.</span>
              <button type="button" onClick={load}>
                Retry ↻
              </button>
            </div>
          )}
          <div className="project-grid" aria-live="polite">
            {!projects && !error && (
              <>
                <ProjectSkeleton />
                <ProjectSkeleton />
                <ProjectSkeleton />
              </>
            )}
            {projects?.projects?.map((project, index) => (
              <a
                className="project"
                href={project.url}
                key={project.id || project.name}
                target="_blank"
                rel="noreferrer"
              >
                <div className="project-top">
                  <span className="project-number">0{index + 1}</span>
                  <span className="project-arrow">↗</span>
                </div>
                <h3>{project.name}</h3>
                <p>{project.description || "A project built with care."}</p>
                <div className="project-meta">
                  {project.language && (
                    <span className="language">
                      <i />
                      {project.language}
                    </span>
                  )}
                  <span className="stars">★ {project.stars}</span>
                </div>
              </a>
            ))}
          </div>
          {projects?.projects?.length === 0 && (
            <p className="empty-state">No public projects to show yet.</p>
          )}
        </section>
      </div>
      <footer className="site-footer">
        <span>DESIGNED & BUILT WITH INTENTION</span>
        <span>© {new Date().getFullYear()} TANISHQ</span>
      </footer>
    </main>
  );
}
