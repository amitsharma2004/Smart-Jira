import { useState } from "react";
import { useNavigate } from "react-router-dom";

const API = "http://localhost:3000/api/v1";

export default function NewProject() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [githubRepo, setGithubRepo] = useState("");
  const [githubOwner, setGithubOwner] = useState("");
  const [autoFix, setAutoFix] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API}/projects`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name, github_repo: githubRepo, github_owner: githubOwner, auto_fix_enabled: autoFix }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to create project");
      navigate("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white border border-zinc-200 rounded-2xl p-8 shadow-sm">
        <button onClick={() => navigate("/dashboard")} className="text-sm text-zinc-400 hover:text-zinc-600 mb-6 flex items-center gap-1">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
          Back
        </button>

        <h1 className="text-lg font-semibold text-zinc-900 mb-1">New project</h1>
        <p className="text-sm text-zinc-400 mb-6">Connect a GitHub repo to get started</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Field label="Project name" required>
            <input type="text" placeholder="My App" value={name} onChange={(e) => setName(e.target.value)}
              className="input" required />
          </Field>

          <Field label="GitHub owner" hint="(username or org)">
            <input type="text" placeholder="your-handle" value={githubOwner} onChange={(e) => setGithubOwner(e.target.value)}
              className="input" />
          </Field>

          <Field label="GitHub repo">
            <input type="text" placeholder="my-repo" value={githubRepo} onChange={(e) => setGithubRepo(e.target.value)}
              className="input" />
          </Field>

          <label className="flex items-center gap-2.5 text-sm text-zinc-600 cursor-pointer">
            <input type="checkbox" checked={autoFix} onChange={(e) => setAutoFix(e.target.checked)}
              className="w-4 h-4 accent-blue-600" />
            Enable auto-fix
          </label>

          {error && <p className="text-xs text-red-500">{error}</p>}

          <button type="submit" disabled={loading}
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-60">
            {loading ? "Creating..." : "Create project"}
          </button>
        </form>
      </div>

      <style>{`.input { width: 100%; padding: 10px 12px; font-size: 14px; border: 1px solid #e4e4e7; border-radius: 8px; outline: none; background: #fff; } .input:focus { border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59,130,246,0.1); }`}</style>
    </div>
  );
}

function Field({ label, hint, required, children }: { label: string; hint?: string; required?: boolean; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[13px] font-medium text-zinc-700">
        {label} {hint && <span className="text-zinc-400 font-normal">{hint}</span>}
        {required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}

import type { ReactNode } from "react";
