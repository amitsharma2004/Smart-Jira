import { useState } from "react";
import type { ChangeEvent } from "react";
import { useUser } from "../../context/UserContext";
import toast from "react-hot-toast";

// ── Icons ────────────────────────────────────────────────────────────────────

const GithubIcon = () => (
  <svg width="16" height="16" viewBox="0 0 98 96" fill="currentColor">
    <path d="M48.9 0C21.9 0 0 22 0 49.2c0 21.7 14 40.1 33.4 46.6 2.4.4 3.3-1.1 3.3-2.4v-8.5c-13.5 2.9-16.4-6.5-16.4-6.5-2.2-5.6-5.4-7.1-5.4-7.1-4.4-3 .3-3 .3-3 4.9.4 7.5 5 7.5 5 4.4 7.5 11.4 5.3 14.2 4.1.4-3.2 1.7-5.3 3.1-6.5-10.8-1.2-22.1-5.4-22.1-24.1 0-5.3 1.9-9.7 5-13.1-.5-1.2-2.2-6.2.5-12.9 0 0 4.1-1.3 13.4 5 3.9-1.1 8-1.6 12.2-1.6 4.1 0 8.3.5 12.2 1.6 9.3-6.3 13.4-5 13.4-5 2.7 6.7 1 11.7.5 12.9 3.1 3.4 5 7.8 5 13.1 0 18.7-11.4 22.8-22.2 24 1.7 1.5 3.3 4.5 3.3 9v13.3c0 1.3.9 2.8 3.4 2.4C84 89.3 98 70.9 98 49.2 97.9 22 76 0 48.9 0z" />
  </svg>
);

const LogoMark = () => (
  <div className="w-8 h-8 bg-zinc-900 rounded-lg flex items-center justify-center flex-shrink-0">
    <svg width="16" height="16" fill="none" viewBox="0 0 16 16">
      <rect x="2" y="2" width="5" height="5" rx="1" fill="white" />
      <rect x="9" y="2" width="5" height="5" rx="1" fill="white" opacity="0.5" />
      <rect x="2" y="9" width="5" height="5" rx="1" fill="white" opacity="0.5" />
      <rect x="9" y="9" width="5" height="5" rx="1" fill="white" />
    </svg>
  </div>
);

// ── Password strength bar ────────────────────────────────────────────────────

const strengthColors: Record<number, string> = {
  0: "bg-zinc-200",
  1: "bg-red-500",
  2: "bg-amber-400",
  3: "bg-green-500",
};

const StrengthBar = ({ password }: { password: string }) => {
  const score = [
    password.length >= 8,
    /[A-Z]/.test(password) && /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;

  return (
    <div className="flex gap-1 mt-1.5">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className={`h-0.5 flex-1 rounded-full transition-all duration-300 ${
            i <= score ? strengthColors[score] : "bg-zinc-200"
          }`}
        />
      ))}
    </div>
  );
};

// ── Reusable input ───────────────────────────────────────────────────────────

interface InputProps {
  id: string;
  label: string;
  type?: string;
  placeholder: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  hint?: string;
}

const Input = ({ label, id, type = "text", placeholder, value, onChange, hint }: InputProps) => (
  <div className="flex flex-col gap-1.5">
    <label htmlFor={id} className="text-[13px] font-medium text-zinc-700">
      {label}
      {hint && <span className="text-zinc-400 font-normal ml-1">{hint}</span>}
    </label>
    <input
      id={id}
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className="w-full px-3 py-2.5 text-sm text-zinc-900 bg-white border border-zinc-200 rounded-lg outline-none placeholder:text-zinc-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all duration-150"
    />
  </div>
);

// ── Login form ───────────────────────────────────────────────────────────────

const LoginForm = ({ onSwitch }: { onSwitch: () => void }) => {
  const { login, loading, error } = useUser();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login({ email, password });
      toast.success("Welcome back!");
      window.location.href = "/dashboard";
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Login failed");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
      <Input id="l-email" label="Email" type="email" placeholder="you@company.com"
        value={email} onChange={(e) => setEmail(e.target.value)} />
      <Input id="l-pass" label="Password" type="password" placeholder="Enter your password"
        value={password} onChange={(e) => setPassword(e.target.value)} />

      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 text-[13px] text-zinc-500 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="w-3.5 h-3.5 rounded accent-blue-600 cursor-pointer"
          />
          Remember me
        </label>
        <button type="button" className="text-[13px] text-blue-600 hover:underline bg-transparent border-none cursor-pointer font-normal">
          Forgot password?
        </button>
      </div>

      {error && <p className="text-[12px] text-red-500">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full py-2.5 mt-1 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 active:scale-[0.99] rounded-lg transition-all duration-150 disabled:opacity-60"
      >
        {loading ? "Signing in..." : "Sign in"}
      </button>

      <Divider />

      <a
        href="http://localhost:3000/api/v1/auth/github"
        className="w-full py-2.5 text-[13px] font-medium text-zinc-700 bg-white border border-zinc-200 hover:bg-zinc-50 hover:border-zinc-300 rounded-lg flex items-center justify-center gap-2.5 transition-all duration-150"
      >
        <GithubIcon /> Continue with GitHub
      </a>

      <p className="text-center text-[13px] text-zinc-500 mt-1">
        Don&apos;t have an account?{" "}
        <button type="button" onClick={onSwitch} className="text-blue-600 hover:underline bg-transparent border-none cursor-pointer font-normal">
          Sign up
        </button>
      </p>
    </form>
  );
};

// ── Signup form ──────────────────────────────────────────────────────────────

const SignupForm = ({ onSwitch }: { onSwitch: () => void }) => {
  const { register, loading, error } = useUser();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [github, setGithub] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await register({ name, email, password, github_username: github });
      toast.success("Account created successfully!");
      window.location.href = "/dashboard";
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Registration failed");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
      <Input id="s-name" label="Full name" placeholder="Rahul Sharma"
        value={name} onChange={(e) => setName(e.target.value)} />
      <Input id="s-email" label="Work email" type="email" placeholder="you@company.com"
        value={email} onChange={(e) => setEmail(e.target.value)} />

      <div className="flex flex-col gap-1.5">
        <label htmlFor="s-pass" className="text-[13px] font-medium text-zinc-700">Password</label>
        <input
          id="s-pass"
          type="password"
          placeholder="Min 8 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-3 py-2.5 text-sm text-zinc-900 bg-white border border-zinc-200 rounded-lg outline-none placeholder:text-zinc-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all duration-150"
        />
        {password && <StrengthBar password={password} />}
      </div>

      <Input id="s-gh" label="GitHub username" hint="(optional)" placeholder="your-handle"
        value={github} onChange={(e) => setGithub(e.target.value)} />

      {error && <p className="text-[12px] text-red-500">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full py-2.5 mt-1 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 active:scale-[0.99] rounded-lg transition-all duration-150 disabled:opacity-60"
      >
        {loading ? "Creating account..." : "Create account"}
      </button>

      <Divider />

      <a
        href="http://localhost:3000/api/v1/auth/github"
        className="w-full py-2.5 text-[13px] font-medium text-zinc-700 bg-white border border-zinc-200 hover:bg-zinc-50 hover:border-zinc-300 rounded-lg flex items-center justify-center gap-2.5 transition-all duration-150"
      >
        <GithubIcon /> Sign up with GitHub
      </a>

      <p className="text-center text-[13px] text-zinc-500 mt-1">
        Already have an account?{" "}
        <button type="button" onClick={onSwitch} className="text-blue-600 hover:underline bg-transparent border-none cursor-pointer font-normal">
          Sign in
        </button>
      </p>
    </form>
  );
};

// ── Divider ──────────────────────────────────────────────────────────────────

const Divider = () => (
  <div className="flex items-center gap-3 text-[12px] text-zinc-400">
    <div className="flex-1 h-px bg-zinc-100" />
    or
    <div className="flex-1 h-px bg-zinc-100" />
  </div>
);

// ── Main page ────────────────────────────────────────────────────────────────

export default function AuthPage() {
  const [tab, setTab] = useState<"login" | "signup">("login");

  return (
    <div className="min-h-screen bg-zinc-100 flex items-center justify-center p-6">
      <div className="w-full max-w-[420px] bg-white border border-zinc-200 rounded-2xl p-10 shadow-sm animate-[fadeUp_0.4s_ease_both]">

        <div className="flex items-center gap-2.5 mb-8">
          <LogoMark />
          <span className="font-mono text-[15px] font-medium text-zinc-900 tracking-tight">
            smart<span className="text-zinc-400">-jira</span>
          </span>
        </div>

        <div className="inline-flex items-center gap-1.5 text-[11px] text-zinc-500 bg-zinc-50 border border-zinc-200 px-2.5 py-1 rounded-full mb-7">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
          All systems operational
        </div>

        <h1 className="text-[22px] font-semibold text-zinc-900 tracking-tight">
          {tab === "login" ? "Welcome back" : "Create your account"}
        </h1>
        <p className="text-sm text-zinc-500 mt-1 mb-7">
          {tab === "login" ? "Sign in to your workspace" : "Start fixing bugs automatically"}
        </p>

        <div className="flex bg-zinc-100 border border-zinc-200 rounded-[10px] p-[3px] mb-7">
          {(["login", "signup"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-2 text-[13px] font-medium rounded-[7px] transition-all duration-150 ${
                tab === t ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-700"
              }`}
            >
              {t === "login" ? "Sign in" : "Create account"}
            </button>
          ))}
        </div>

        {tab === "login"
          ? <LoginForm onSwitch={() => setTab("signup")} />
          : <SignupForm onSwitch={() => setTab("login")} />
        }
      </div>

      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
