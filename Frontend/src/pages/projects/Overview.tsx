import { useOutletContext } from "react-router-dom";

interface Project {
  id: string;
  name: string;
  github_repo: string;
  github_owner: string;
  auto_fix_enabled: boolean;
}

const stats = [
  { label: "Open issues",  value: "0",  sub: "No issues yet",   valueClass: "text-zinc-900" },
  { label: "Fixed by AI",  value: "0",  sub: "No fixes yet",    valueClass: "text-green-600" },
  { label: "PRs raised",   value: "0",  sub: "No PRs yet",      valueClass: "text-blue-600" },
  { label: "Avg fix time", value: "—",  sub: "Not enough data", valueClass: "text-violet-600" },
];

export default function Overview() {
  const { project } = useOutletContext<{ project: Project | null }>();

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-7">
        <h1 className="text-2xl font-semibold text-zinc-900">Overview</h1>
        <div className="flex items-center gap-2 mt-1 text-sm text-zinc-500">
          {project?.github_owner && project?.github_repo ? (
            <span>{project.github_owner}/{project.github_repo}</span>
          ) : (
            <span>No repository linked</span>
          )}
          {project && (
            <>
              <span>·</span>
              <span className="flex items-center gap-1.5 text-green-600 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                Active
              </span>
            </>
          )}
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        {stats.map((s) => (
          <div key={s.label} className="bg-white border border-zinc-200 rounded-xl p-5">
            <p className="text-sm text-zinc-500 mb-2">{s.label}</p>
            <p className={`text-3xl font-semibold ${s.valueClass}`}>{s.value}</p>
            <p className="text-xs text-zinc-400 mt-1">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-5 gap-4">
        {/* Recent issues */}
        <div className="col-span-3 bg-white border border-zinc-200 rounded-xl p-5">
          <p className="font-medium text-zinc-900 mb-4">Recent issues</p>
          <EmptyState message="No issues have been tracked yet. Connect your GitHub repo to get started." />
        </div>

        {/* Agent activity */}
        <div className="col-span-2 bg-white border border-zinc-200 rounded-xl p-5">
          <p className="font-medium text-zinc-900 mb-4">Agent activity</p>
          <EmptyState message="No agent activity yet. Agents will appear here once they start working." />
        </div>
      </div>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <div className="w-10 h-10 rounded-xl bg-zinc-100 flex items-center justify-center mb-3">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#a1a1aa" strokeWidth="1.5">
          <circle cx="12" cy="12" r="9" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      </div>
      <p className="text-sm text-zinc-400 max-w-[200px] leading-relaxed">{message}</p>
    </div>
  );
}
