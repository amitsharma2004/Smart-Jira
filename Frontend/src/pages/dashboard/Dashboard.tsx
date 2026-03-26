import { useEffect, useState } from "react";
import { useUser } from "../../context/UserContext";
import { useNavigate } from "react-router-dom";
const API = "http://localhost:3000/api/v1";

interface Project {
  id: string;
  name: string;
  github_repo: string;
  github_owner: string;
  auto_fix_enabled: boolean;
  created_at: string;
}

export default function Dashboard() {
  const { user, logout, loading: authLoading } = useUser();
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/projects`, { credentials: "include" })
      .then((r) => r.json())
      .then((data) => setProjects(data.projects ?? []))
      .catch(() => setProjects([]))
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/auth");
  };

  if (authLoading) return null;

  return (
    <div className="min-h-screen bg-zinc-50">
      {/* Navbar */}
      <header className="bg-white border-b border-zinc-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 bg-zinc-900 rounded-lg flex items-center justify-center">
            <svg width="14" height="14" fill="none" viewBox="0 0 16 16">
              <rect x="2" y="2" width="5" height="5" rx="1" fill="white" />
              <rect x="9" y="2" width="5" height="5" rx="1" fill="white" opacity="0.5" />
              <rect x="2" y="9" width="5" height="5" rx="1" fill="white" opacity="0.5" />
              <rect x="9" y="9" width="5" height="5" rx="1" fill="white" />
            </svg>
          </div>
          <span className="font-mono text-sm font-medium text-zinc-900">
            smart<span className="text-zinc-400">-jira</span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm text-zinc-500">{user?.email}</span>
          <button
            onClick={handleLogout}
            className="text-sm text-zinc-600 border border-zinc-200 px-3 py-1.5 rounded-lg hover:bg-zinc-50 transition-colors"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-xl font-semibold text-zinc-900">
              Welcome back, {user?.name ?? user?.email}
            </h1>
            <p className="text-sm text-zinc-500 mt-0.5">Here are your projects</p>
          </div>
          <button
            onClick={() => navigate("/projects/new")}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M12 5v14M5 12h14" />
            </svg>
            New project
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-24 text-zinc-400 text-sm">
            Loading...
          </div>
        ) : projects.length === 0 ? (
          <EmptyState onNew={() => navigate("/projects/new")} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

// ── Empty state ───────────────────────────────────────────────────────────────

function EmptyState({ onNew }: { onNew: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-14 h-14 bg-zinc-100 rounded-2xl flex items-center justify-center mb-4">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#a1a1aa" strokeWidth="1.5">
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <path d="M17.5 14v6M14.5 17h6" />
        </svg>
      </div>
      <p className="text-zinc-700 font-medium mb-1">No projects yet</p>
      <p className="text-sm text-zinc-400 mb-5">Create your first project to get started</p>
      <button
        onClick={onNew}
        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M12 5v14M5 12h14" />
        </svg>
        Create new project
      </button>
    </div>
  );
}

// ── Project card ──────────────────────────────────────────────────────────────

function ProjectCard({ project }: { project: Project }) {
  const navigate = useNavigate();
  return (
    <div
      onClick={() => navigate(`/projects/${project.id}/overview`)}
      className="bg-white border border-zinc-200 rounded-xl p-5 hover:shadow-sm transition-shadow cursor-pointer"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="w-9 h-9 bg-zinc-100 rounded-lg flex items-center justify-center">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#52525b" strokeWidth="1.5">
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="3" width="7" height="7" rx="1" />
            <rect x="3" y="14" width="7" height="7" rx="1" />
            <rect x="14" y="14" width="7" height="7" rx="1" />
          </svg>
        </div>
        {project.auto_fix_enabled && (
          <span className="text-[11px] bg-green-50 text-green-600 border border-green-200 px-2 py-0.5 rounded-full">
            Auto-fix on
          </span>
        )}
      </div>
      <p className="font-medium text-zinc-900 text-sm mb-1">{project.name}</p>
      {project.github_repo && (
        <p className="text-xs text-zinc-400 truncate">
          {project.github_owner}/{project.github_repo}
        </p>
      )}
      <p className="text-[11px] text-zinc-300 mt-3">
        {new Date(project.created_at).toLocaleDateString()}
      </p>
    </div>
  );
}
