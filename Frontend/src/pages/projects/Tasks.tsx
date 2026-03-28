import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";

const API = "http://localhost:3000/api/v1";

type Status = "open" | "in_progress" | "fix_suggested" | "fix_applied" | "resolved";
type Priority = "P0" | "P1" | "P2" | "P3";

interface Task {
  id: string;
  title: string;
  priority: Priority;
  status: Status;
  github_issue_number: number | null;
  confidence: string | null;
  fix_applied: boolean;
  assigned_to: string | null;
  users: { id: string; name: string } | null;
  created_at: string;
  resolved_at: string | null;
}

const FILTERS: { label: string; value: string }[] = [
  { label: "All", value: "all" },
  { label: "Open", value: "open" },
  { label: "In progress", value: "in_progress" },
  { label: "Fix suggested", value: "fix_suggested" },
  { label: "Fix applied", value: "fix_applied" },
  { label: "Resolved", value: "resolved" },
];

const priorityColors: Record<Priority, string> = {
  P0: "text-red-600 border-red-300 bg-red-50",
  P1: "text-orange-500 border-orange-300 bg-orange-50",
  P2: "text-yellow-600 border-yellow-300 bg-yellow-50",
  P3: "text-zinc-500 border-zinc-300 bg-zinc-50",
};

const statusStyles: Record<Status, string> = {
  open:          "text-zinc-500 bg-zinc-100",
  in_progress:   "text-blue-600 bg-blue-50",
  fix_suggested: "text-violet-600 bg-violet-50",
  fix_applied:   "text-green-600 bg-green-50",
  resolved:      "text-emerald-600 bg-emerald-50",
};

const statusLabel: Record<Status, string> = {
  open:          "Open",
  in_progress:   "In progress",
  fix_suggested: "Fix suggested",
  fix_applied:   "Fix applied",
  resolved:      "Resolved",
};

const confidenceColor: Record<string, string> = {
  high:   "text-green-600",
  medium: "text-amber-500",
  low:    "text-red-500",
};

export default function Tasks() {
  const { id: projectId } = useParams<{ id: string }>();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const fetchTasks = () => {
    setLoading(true);
    const url = filter === "all"
      ? `${API}/projects/${projectId}/tasks`
      : `${API}/projects/${projectId}/tasks?status=${filter}`;

    fetch(url, { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setTasks(d.tasks ?? []))
      .catch(() => toast.error("Failed to load tasks"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchTasks(); }, [filter, projectId]);

  const filtered = tasks;

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-zinc-900">Tasks</h1>
        <button onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M12 5v14M5 12h14" />
          </svg>
          New issue
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-2 mb-5 flex-wrap">
        {FILTERS.map((f) => (
          <button key={f.value} onClick={() => setFilter(f.value)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              filter === f.value
                ? "bg-zinc-900 text-white"
                : "bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-50"
            }`}>
            {f.label}
          </button>
        ))}
        <span className="ml-auto text-sm text-zinc-400">{filtered.length} issue{filtered.length !== 1 ? "s" : ""}</span>
      </div>

      {/* Table */}
      <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-sm text-zinc-400">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-sm text-zinc-400">No issues found</p>
            <button onClick={() => setShowModal(true)}
              className="mt-3 text-sm text-blue-600 hover:underline">Create your first issue</button>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-100 text-xs text-zinc-400 font-medium">
                <th className="text-left px-5 py-3 w-12">#</th>
                <th className="text-left px-3 py-3">Issue</th>
                <th className="text-left px-3 py-3 w-24">Priority</th>
                <th className="text-left px-3 py-3 w-32">Status</th>
                <th className="text-left px-3 py-3 w-28">Assignee</th>
                <th className="text-left px-3 py-3 w-24">Confidence</th>
                <th className="text-left px-3 py-3 w-16">PR</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((task, i) => (
                <tr key={task.id} className={`border-b border-zinc-50 hover:bg-zinc-50 transition-colors ${i === filtered.length - 1 ? "border-none" : ""}`}>
                  <td className="px-5 py-3.5 text-zinc-400 text-xs">
                    {task.github_issue_number ? `#${task.github_issue_number}` : "—"}
                  </td>
                  <td className="px-3 py-3.5 text-zinc-800 font-medium">{task.title}</td>
                  <td className="px-3 py-3.5">
                    <span className={`text-[11px] font-semibold border px-1.5 py-0.5 rounded ${priorityColors[task.priority]}`}>
                      {task.priority}
                    </span>
                  </td>
                  <td className="px-3 py-3.5">
                    <span className={`text-[11px] font-medium px-2 py-1 rounded-full ${statusStyles[task.status]}`}>
                      {statusLabel[task.status]}
                    </span>
                  </td>
                  <td className="px-3 py-3.5 text-zinc-600">
                    {task.users ? (
                      <div className="flex items-center gap-1.5">
                        <div className="w-5 h-5 rounded-full bg-violet-500 flex items-center justify-center text-[9px] text-white font-bold">
                          {task.users.name[0].toUpperCase()}
                        </div>
                        <span className="text-xs">{task.users.name}</span>
                      </div>
                    ) : <span className="text-zinc-300">—</span>}
                  </td>
                  <td className="px-3 py-3.5">
                    {task.confidence
                      ? <span className={`text-xs font-medium ${confidenceColor[task.confidence] ?? "text-zinc-500"}`}>{task.confidence}</span>
                      : <span className="text-zinc-300">—</span>}
                  </td>
                  <td className="px-3 py-3.5 text-xs text-blue-600">
                    {task.github_issue_number && task.status === "resolved" ? (
                      <span className="flex items-center gap-0.5">
                        #{task.github_issue_number + 1}
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                          <polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" />
                        </svg>
                      </span>
                    ) : <span className="text-zinc-300">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && <NewIssueModal projectId={projectId!} onClose={() => setShowModal(false)} onCreated={fetchTasks} />}
    </div>
  );
}

// ── New Issue Modal ───────────────────────────────────────────────────────────

function NewIssueModal({ projectId, onClose, onCreated }: { projectId: string; onClose: () => void; onCreated: () => void }) {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<Priority>("P2");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API}/projects/${projectId}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ title, priority }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to create issue");
      toast.success("Issue created");
      onCreated();
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-semibold text-zinc-900">New issue</h2>
          <button onClick={onClose} className="text-zinc-400 hover:text-zinc-600">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-medium text-zinc-700">Title <span className="text-red-400">*</span></label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} required
              placeholder="Describe the issue..."
              className="w-full px-3 py-2.5 text-sm border border-zinc-200 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10" />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-medium text-zinc-700">Priority</label>
            <div className="flex gap-2">
              {(["P0", "P1", "P2", "P3"] as Priority[]).map((p) => (
                <button key={p} type="button" onClick={() => setPriority(p)}
                  className={`flex-1 py-2 text-xs font-semibold border rounded-lg transition-colors ${
                    priority === p ? priorityColors[p] + " border-current" : "border-zinc-200 text-zinc-400 hover:bg-zinc-50"
                  }`}>
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2 pt-1">
            <button type="button" onClick={onClose}
              className="flex-1 py-2.5 border border-zinc-200 text-sm rounded-lg hover:bg-zinc-50 transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={loading}
              className="flex-1 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-60">
              {loading ? "Creating..." : "Create issue"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
