import { useState } from "react";
import { useOutletContext, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";

const API = "http://localhost:3000/api/v1";

interface Project {
  id: string;
  name: string;
  github_repo: string;
  github_owner: string;
  auto_fix_enabled: boolean;
}

export default function ProjectSettings() {
  const { project } = useOutletContext<{ project: Project | null }>();
  const { id: projectId } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [name, setName] = useState(project?.name ?? "");
  const [githubOwner, setGithubOwner] = useState(project?.github_owner ?? "");
  const [githubRepo, setGithubRepo] = useState(project?.github_repo ?? "");
  const [autoFix, setAutoFix] = useState(project?.auto_fix_enabled ?? false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const webhookUrl = `${API}/webhooks/github/${projectId}`;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`${API}/projects/${projectId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name, github_owner: githubOwner, github_repo: githubRepo, auto_fix_enabled: autoFix }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Update failed");
      toast.success("Project updated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await fetch(`${API}/projects/${projectId}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Delete failed");
      toast.success("Project deleted");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
      setDeleting(false);
    }
  };

  const copyWebhook = () => {
    navigator.clipboard.writeText(webhookUrl);
    toast.success("Webhook URL copied");
  };

  return (
    <div className="p-8 max-w-2xl">
      <div className="mb-7">
        <h1 className="text-2xl font-semibold text-zinc-900">Settings</h1>
        <p className="text-sm text-zinc-400 mt-1">Manage your project configuration</p>
      </div>

      {/* General settings */}
      <Section title="General">
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <Field label="Project name" required>
            <input value={name} onChange={(e) => setName(e.target.value)}
              className="input" placeholder="My App" required />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="GitHub owner">
              <input value={githubOwner} onChange={(e) => setGithubOwner(e.target.value)}
                className="input" placeholder="acme-corp" />
            </Field>
            <Field label="GitHub repo">
              <input value={githubRepo} onChange={(e) => setGithubRepo(e.target.value)}
                className="input" placeholder="my-repo" />
            </Field>
          </div>

          <div className="flex items-center justify-between py-3 px-4 bg-zinc-50 border border-zinc-200 rounded-lg">
            <div>
              <p className="text-sm font-medium text-zinc-800">Auto-fix by agents</p>
              <p className="text-xs text-zinc-400 mt-0.5">Allow agents to apply code fixes automatically</p>
            </div>
            <button type="button" onClick={() => setAutoFix((v) => !v)}
              className={`relative w-10 h-5 rounded-full transition-colors flex-shrink-0 ${autoFix ? "bg-blue-600" : "bg-zinc-300"}`}>
              <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${autoFix ? "translate-x-5" : "translate-x-0.5"}`} />
            </button>
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={saving}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-60">
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </Section>

      {/* Webhook */}
      <Section title="GitHub Webhook">
        <p className="text-sm text-zinc-500 mb-3">
          Add this URL as a webhook in your GitHub repo settings to enable issue tracking.
          Set content type to <code className="bg-zinc-100 px-1 rounded text-xs">application/json</code>.
        </p>
        <div className="flex items-center gap-2">
          <input readOnly value={webhookUrl}
            className="input flex-1 text-xs text-zinc-500 bg-zinc-50 cursor-default" />
          <button onClick={copyWebhook}
            className="flex items-center gap-1.5 px-3 py-2 border border-zinc-200 rounded-lg text-sm text-zinc-600 hover:bg-zinc-50 transition-colors flex-shrink-0">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
            Copy
          </button>
        </div>
      </Section>

      {/* Danger zone */}
      <Section title="Danger zone" danger>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-zinc-800">Delete this project</p>
            <p className="text-xs text-zinc-400 mt-0.5">This will permanently delete the project and all its data</p>
          </div>
          {!confirmDelete ? (
            <button onClick={() => setConfirmDelete(true)}
              className="px-4 py-2 border border-red-300 text-red-600 text-sm font-medium rounded-lg hover:bg-red-50 transition-colors">
              Delete project
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-500">Are you sure?</span>
              <button onClick={() => setConfirmDelete(false)}
                className="px-3 py-1.5 text-sm border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors">
                Cancel
              </button>
              <button onClick={handleDelete} disabled={deleting}
                className="px-3 py-1.5 text-sm bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors disabled:opacity-60">
                {deleting ? "Deleting..." : "Yes, delete"}
              </button>
            </div>
          )}
        </div>
      </Section>

      <style>{`.input { width: 100%; padding: 9px 12px; font-size: 13px; border: 1px solid #e4e4e7; border-radius: 8px; outline: none; background: #fff; } .input:focus { border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59,130,246,0.1); }`}</style>
    </div>
  );
}

function Section({ title, danger, children }: { title: string; danger?: boolean; children: React.ReactNode }) {
  return (
    <div className={`mb-6 bg-white border rounded-xl p-5 ${danger ? "border-red-200" : "border-zinc-200"}`}>
      <p className={`text-sm font-semibold mb-4 ${danger ? "text-red-600" : "text-zinc-700"}`}>{title}</p>
      {children}
    </div>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[13px] font-medium text-zinc-700">
        {label}{required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}
