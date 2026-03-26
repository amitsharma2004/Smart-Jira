import { NavLink, Outlet, useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useUser } from "../../context/UserContext";

const API = "http://localhost:3000/api/v1";

interface Project {
  id: string;
  name: string;
  github_repo: string;
  github_owner: string;
  auto_fix_enabled: boolean;
}

const navItems = [
  { to: "overview", label: "Overview", icon: <GridIcon /> },
  { to: "tasks",    label: "Tasks",    icon: <TaskIcon /> },
  { to: "agents",   label: "Agents",   icon: <AgentIcon /> },
  { to: "settings", label: "Settings", icon: <SettingsIcon /> },
];

export default function ProjectLayout() {
  const { id } = useParams<{ id: string }>();
  const { user, logout } = useUser();
  const navigate = useNavigate();
  const [project, setProject] = useState<Project | null>(null);

  const handleLogout = async () => {
    await logout();
    navigate("/auth");
  };

  useEffect(() => {
    fetch(`${API}/projects/${id}`, { credentials: "include" })
      .then((r) => r.ok ? r.json() : null)
      .then((d) => d?.project ? setProject(d.project) : navigate("/dashboard"));
  }, [id, navigate]);

  const initials = (name: string) =>
    name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);

  return (
    <div className="flex h-screen bg-zinc-950 text-white overflow-hidden">
      {/* Sidebar */}
      <aside className="w-56 flex-shrink-0 flex flex-col bg-zinc-900 border-r border-zinc-800">
        {/* Logo */}
        <div className="flex items-center gap-2 px-4 py-4 border-b border-zinc-800">
          <div className="w-7 h-7 bg-white rounded-lg flex items-center justify-center">
            <svg width="14" height="14" fill="none" viewBox="0 0 16 16">
              <rect x="2" y="2" width="5" height="5" rx="1" fill="#18181b" />
              <rect x="9" y="2" width="5" height="5" rx="1" fill="#18181b" opacity="0.5" />
              <rect x="2" y="9" width="5" height="5" rx="1" fill="#18181b" opacity="0.5" />
              <rect x="9" y="9" width="5" height="5" rx="1" fill="#18181b" />
            </svg>
          </div>
          <span className="font-mono text-sm font-medium text-white">smart-jira</span>
        </div>

        {/* Workspace */}
        {user && (
          <div className="px-3 py-3 border-b border-zinc-800">
            <div className="flex items-center gap-2.5 bg-zinc-800 rounded-lg px-3 py-2">
              <div className="w-6 h-6 rounded bg-violet-600 flex items-center justify-center text-[10px] font-bold flex-shrink-0">
                {initials(user.name || user.email)}
              </div>
              <span className="text-sm text-zinc-200 truncate">{user.name || user.email}</span>
            </div>
          </div>
        )}

        {/* Project info */}
        <div className="px-4 pt-4 pb-2">
          <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-2">Project</p>
          {project && (
            <>
              <div className="flex items-center gap-2 mb-0.5">
                <span className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0" />
                <span className="text-sm font-semibold text-white truncate">{project.name}</span>
              </div>
              {project.github_owner && project.github_repo && (
                <p className="text-[11px] text-zinc-500 pl-4 truncate">
                  {project.github_owner}/{project.github_repo}
                </p>
              )}
            </>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2 py-2 flex flex-col gap-0.5">
          {navItems.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={`/projects/${id}/${to}`}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
                  isActive
                    ? "bg-zinc-700 text-white font-medium"
                    : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800"
                }`
              }
            >
              {icon}
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User footer */}
        {user && (
          <div className="px-4 py-3 border-t border-zinc-800">
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-7 h-7 rounded-full bg-violet-600 flex items-center justify-center text-[11px] font-bold flex-shrink-0">
                {initials(user.name || user.email)}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-zinc-200 truncate">{user.name}</p>
                <p className="text-[10px] text-zinc-500 capitalize">{user.role}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              Logout
            </button>
          </div>
        )}
      </aside>

      {/* Content */}
      <main className="flex-1 overflow-y-auto bg-zinc-50 text-zinc-900">
        <Outlet context={{ project }} />
      </main>
    </div>
  );
}

function GridIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  );
}
function TaskIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" />
      <line x1="8" y1="18" x2="21" y2="18" /><polyline points="3 6 4 7 6 5" /><polyline points="3 12 4 13 6 11" /><polyline points="3 18 4 19 6 17" />
    </svg>
  );
}
function AgentIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
    </svg>
  );
}
function SettingsIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}
