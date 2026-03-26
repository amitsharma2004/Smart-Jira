import { useEffect, useState } from "react";
import { useOutletContext, useParams } from "react-router-dom";
import toast from "react-hot-toast";

const API = "http://localhost:3000/api/v1";

interface Agent {
  id: string;
  name: string;
  type: string;
  config: Record<string, unknown>;
  is_active: boolean;
}

const agentMeta: Record<string, { icon: string; description: string }> = {
  ISSUE_ANALYZER:   { icon: "🔍", description: "Analyzes incoming GitHub issues, auto-labels and assigns them." },
  CODE_FIXER:       { icon: "🛠️", description: "Suggests or applies code fixes based on issue context." },
  STANDUP_REPORTER: { icon: "📋", description: "Sends daily standup summaries to your Slack channel." },
};

export default function Agents() {
  const { id: projectId } = useParams<{ id: string }>();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/projects/${projectId}/agents`, { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setAgents(d.agents ?? []))
      .catch(() => toast.error("Failed to load agents"))
      .finally(() => setLoading(false));
  }, [projectId]);

  const toggleAgent = async (agent: Agent) => {
    const updated = { is_active: !agent.is_active };
    const res = await fetch(`${API}/projects/${projectId}/agents/${agent.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(updated),
    });
    if (res.ok) {
      setAgents((prev) => prev.map((a) => a.id === agent.id ? { ...a, ...updated } : a));
      toast.success(`${agent.name} ${updated.is_active ? "enabled" : "disabled"}`);
    } else {
      toast.error("Failed to update agent");
    }
  };

  return (
    <div className="p-8">
      <div className="mb-7">
        <h1 className="text-2xl font-semibold text-zinc-900">Agents</h1>
        <p className="text-sm text-zinc-400 mt-1">Manage the AI agents running on this project</p>
      </div>

      {loading ? (
        <p className="text-sm text-zinc-400">Loading agents...</p>
      ) : (
        <div className="flex flex-col gap-4 max-w-2xl">
          {agents.map((agent) => {
            const meta = agentMeta[agent.type] ?? { icon: "🤖", description: "" };
            return (
              <div key={agent.id} className="bg-white border border-zinc-200 rounded-xl p-5 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <span className="text-2xl mt-0.5">{meta.icon}</span>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-zinc-900 text-sm">{agent.name}</p>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${
                        agent.is_active
                          ? "text-green-600 bg-green-50 border-green-200"
                          : "text-zinc-400 bg-zinc-50 border-zinc-200"
                      }`}>
                        {agent.is_active ? "Active" : "Inactive"}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-1">{meta.description}</p>
                  </div>
                </div>

                {/* Toggle */}
                <button
                  onClick={() => toggleAgent(agent)}
                  className={`relative w-10 h-5 rounded-full transition-colors flex-shrink-0 mt-1 ${
                    agent.is_active ? "bg-blue-600" : "bg-zinc-200"
                  }`}
                >
                  <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                    agent.is_active ? "translate-x-5" : "translate-x-0.5"
                  }`} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
