import React, { useState } from "react";
import { FolderArchive, Github, ArrowRight, Sparkles, CheckCircle2, XCircle, Moon, Sun, Laptop, Trash2 } from "lucide-react";
import { useAppTheme } from "./ThemeContext.tsx";
import { BuildHistoryItem } from "../types.ts";

interface HomeViewProps {
  onNavigateToUpload: (mode: "zip" | "github") => void;
  recentBuilds: BuildHistoryItem[];
  onSelectBuild: (build: BuildHistoryItem) => void;
  onDeleteBuild: (id: string) => void;
  quickAnalyzeGithub: (url: string) => void;
  isAnalyzing: boolean;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onNavigateToUpload,
  recentBuilds,
  onSelectBuild,
  onDeleteBuild,
  quickAnalyzeGithub,
  isAnalyzing,
}) => {
  const { settings, updateSetting, isDark } = useAppTheme();
  const [githubUrl, setGithubUrl] = useState("");

  const handleQuickGithubSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!githubUrl.trim()) return;
    quickAnalyzeGithub(githubUrl.trim());
  };

  const toggleTheme = () => {
    const nextTheme = settings.theme === "dark" ? "light" : "dark";
    updateSetting("theme", nextTheme);
  };

  return (
    <div id="home-view-container" className="space-y-6 pb-24 animate-fade-in">
      {/* Premium Elegant Header */}
      <div id="home-header" className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shadow-md relative overflow-hidden"
            style={{
              background: "linear-gradient(135deg, rgb(var(--accent-rgb)) 0%, rgba(var(--accent-rgb), 0.6) 100%)",
            }}
          >
            <div className="absolute inset-0 bg-white/10" />
            <span className="text-white font-bold text-lg tracking-wider">K</span>
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">KotlinAPK</h1>
            <p className="text-[11px] text-neutral-400 font-mono tracking-wide uppercase">Compiler Sandbox</p>
          </div>
        </div>

        {/* Dynamic Theme Switcher */}
        <button
          id="toggle-theme-button"
          onClick={toggleTheme}
          className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 border ${
            isDark
              ? "bg-[#1c1c1e] border-neutral-800 text-amber-400"
              : "bg-neutral-50 border-neutral-200 text-neutral-600"
          }`}
        >
          {settings.theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>

      {/* Hero Welcome banner */}
      <div
        id="home-hero-card"
        className="rounded-2xl p-5 border relative overflow-hidden glass-panel"
        style={{
          backgroundColor: isDark ? "rgba(28, 28, 30, 0.4)" : "rgba(255, 255, 255, 0.6)",
          borderColor: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)",
        }}
      >
        <div
          className="absolute -right-12 -top-12 w-32 h-32 rounded-full opacity-10 blur-xl"
          style={{ backgroundColor: "rgb(var(--accent-rgb))" }}
        />
        <div className="flex items-center gap-1.5 mb-2">
          <Sparkles size={14} style={{ color: "rgb(var(--accent-rgb))" }} />
          <span className="text-xs font-semibold tracking-wider uppercase" style={{ color: "rgb(var(--accent-rgb))" }}>
            Android Build Platform
          </span>
        </div>
        <h2 className="text-lg font-bold leading-tight mb-1.5">Compile Kotlin Projects instantly to Debug APK</h2>
        <p className="text-xs text-neutral-400 leading-relaxed">
          Upload any standard Android project .zip or point to a public GitHub URL. Our sandbox compiles and packs actual APK files.
        </p>
      </div>

      {/* High-touch Quick Launch Buttons */}
      <div id="home-launchers" className="grid grid-cols-2 gap-4">
        <button
          id="launcher-zip-upload"
          onClick={() => onNavigateToUpload("zip")}
          className={`p-4 rounded-2xl border text-left flex flex-col justify-between h-36 transition-all duration-300 relative group overflow-hidden ${
            isDark ? "bg-[#1c1c1e] border-neutral-800" : "bg-neutral-50 border-neutral-200"
          }`}
        >
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300"
            style={{
              backgroundColor: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.03)",
              color: "rgb(var(--accent-rgb))",
            }}
          >
            <FolderArchive size={20} />
          </div>
          <div>
            <h3 className="font-bold text-sm leading-none mb-1">Upload ZIP</h3>
            <p className="text-[11px] text-neutral-400">Android Studio project</p>
          </div>
          <div className="absolute right-4 bottom-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <ArrowRight size={16} style={{ color: "rgb(var(--accent-rgb))" }} />
          </div>
        </button>

        <button
          id="launcher-github-clone"
          onClick={() => onNavigateToUpload("github")}
          className={`p-4 rounded-2xl border text-left flex flex-col justify-between h-36 transition-all duration-300 relative group overflow-hidden ${
            isDark ? "bg-[#1c1c1e] border-neutral-800" : "bg-neutral-50 border-neutral-200"
          }`}
        >
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300"
            style={{
              backgroundColor: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.03)",
              color: "rgb(var(--accent-rgb))",
            }}
          >
            <Github size={20} />
          </div>
          <div>
            <h3 className="font-bold text-sm leading-none mb-1">GitHub Repo</h3>
            <p className="text-[11px] text-neutral-400">Paste repository URL</p>
          </div>
          <div className="absolute right-4 bottom-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <ArrowRight size={16} style={{ color: "rgb(var(--accent-rgb))" }} />
          </div>
        </button>
      </div>

      {/* GitHub Quick Paste Form */}
      <div
        id="github-quick-card"
        className={`p-4 rounded-2xl border ${
          isDark ? "bg-[#1c1c1e]/50 border-neutral-800" : "bg-white border-neutral-100"
        }`}
      >
        <h3 className="font-bold text-xs uppercase font-mono tracking-wider text-neutral-400 mb-3">Quick Clone URL</h3>
        <form onSubmit={handleQuickGithubSubmit} className="flex gap-2">
          <input
            id="github-quick-input"
            type="text"
            value={githubUrl}
            onChange={(e) => setGithubUrl(e.target.value)}
            placeholder="https://github.com/user/project"
            className={`flex-1 text-xs px-3.5 h-11 rounded-xl outline-none border transition-all duration-300 ${
              isDark
                ? "bg-[#121214] border-neutral-800 focus:border-neutral-700 text-white"
                : "bg-neutral-50 border-neutral-200 focus:border-neutral-300 text-neutral-900"
            }`}
          />
          <button
            id="github-quick-submit"
            type="submit"
            disabled={isAnalyzing}
            className="px-4 rounded-xl text-white text-xs font-medium flex items-center justify-center transition-transform active:scale-95 disabled:opacity-50 h-11"
            style={{ backgroundColor: "rgb(var(--accent-rgb))" }}
          >
            {isAnalyzing ? "Analyzing..." : "Analyze"}
          </button>
        </form>
      </div>

      {/* Recent Builds List */}
      <div id="recent-builds-section" className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-xs uppercase font-mono tracking-wider text-neutral-400">Recent Builds</h3>
          <span className="text-[10px] text-neutral-500 font-mono">{recentBuilds.length} total</span>
        </div>

        {recentBuilds.length === 0 ? (
          <div
            id="no-builds-banner"
            className={`rounded-2xl p-6 border text-center ${
              isDark ? "bg-[#1c1c1e]/20 border-neutral-800" : "bg-neutral-50/50 border-neutral-100"
            }`}
          >
            <p className="text-xs text-neutral-400 mb-0.5">No recent compiler builds found.</p>
            <p className="text-[10px] text-neutral-500">Go to Upload to analyze and compile your first project.</p>
          </div>
        ) : (
          <div id="recent-builds-list" className="space-y-2">
            {recentBuilds.slice(0, 5).map((build) => (
              <div
                key={build.id}
                id={`recent-build-${build.id}`}
                className={`p-3.5 rounded-2xl border flex items-center justify-between cursor-pointer transition-all duration-200 hover:scale-[1.01] ${
                  isDark ? "bg-[#1c1c1e] border-neutral-800 hover:bg-[#242427]" : "bg-neutral-50 border-neutral-200 hover:bg-neutral-100/50"
                }`}
                onClick={() => onSelectBuild(build)}
              >
                <div className="flex items-center gap-3">
                  <div className="flex-shrink-0">
                    {build.status === "success" ? (
                      <CheckCircle2 size={18} className="text-emerald-500" />
                    ) : (
                      <XCircle size={18} className="text-rose-500" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-bold text-xs truncate max-w-[160px]">{build.name}</h4>
                    <p className="text-[10px] text-neutral-400 font-mono truncate max-w-[160px]">{build.packageName}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-[10px] font-mono block text-neutral-500">{build.size}</span>
                    <span className="text-[9px] font-mono text-neutral-400">
                      {new Date(build.timestamp).toLocaleDateString([], { month: "short", day: "numeric" })}
                    </span>
                  </div>
                  <button
                    id={`delete-recent-${build.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteBuild(build.id);
                    }}
                    className="p-1.5 rounded-lg text-neutral-500 hover:text-rose-500 hover:bg-rose-500/10 transition-all"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
export default HomeView;
