import React, { useState, useRef } from "react";
import { UploadCloud, FileArchive, Github, Link, AlertCircle, Sparkles, Search, Star, RefreshCw, Compass, ArrowRight, Check } from "lucide-react";
import { useAppTheme } from "./ThemeContext.tsx";

interface UploadViewProps {
  onAnalyzeZip: (file: File) => void;
  onAnalyzeGithub: (url: string) => void;
  isAnalyzing: boolean;
  error: string | null;
  initialMode?: "zip" | "github";
}

interface GithubRepo {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  description: string;
  stargazers_count: number;
  language: string;
  updated_at: string;
}

export const UploadView: React.FC<UploadViewProps> = ({
  onAnalyzeZip,
  onAnalyzeGithub,
  isAnalyzing,
  error,
  initialMode = "zip",
}) => {
  const { isDark } = useAppTheme();
  const [mode, setMode] = useState<"zip" | "github">(initialMode);
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [githubUrl, setGithubUrl] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // GitHub Explorer State
  const [searchUser, setSearchUser] = useState("android");
  const [repos, setRepos] = useState<GithubRepo[]>([]);
  const [isSearchingRepos, setIsSearchingRepos] = useState(false);
  const [repoSearchQuery, setRepoSearchQuery] = useState("");
  const [repoError, setRepoError] = useState<string | null>(null);
  const [selectedRepoId, setSelectedRepoId] = useState<number | null>(null);

  const popularUsers = ["android", "square", "Zhuinden", "Kotlin", "google"];

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.name.endsWith(".zip")) {
        setSelectedFile(file);
      } else {
        alert("Please upload an Android Studio or Kotlin project in .ZIP archive format.");
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  const handleZipSubmit = () => {
    if (!selectedFile) return;
    onAnalyzeZip(selectedFile);
  };

  const handleGithubSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!githubUrl.trim()) return;
    onAnalyzeGithub(githubUrl.trim());
  };

  const fetchUserRepos = async (usernameToFetch: string) => {
    if (!usernameToFetch.trim()) return;
    setIsSearchingRepos(true);
    setRepoError(null);
    try {
      const res = await fetch(`https://api.github.com/users/${usernameToFetch}/repos?per_page=100&sort=updated`);
      if (!res.ok) {
        throw new Error("Could not find GitHub user or organization.");
      }
      const data = await res.json();
      // Filter for repositories that might be Android or Kotlin/Java
      const sortedRepos = data.map((repo: any) => ({
        id: repo.id,
        name: repo.name,
        full_name: repo.full_name,
        html_url: repo.html_url,
        description: repo.description || "No description provided.",
        stargazers_count: repo.stargazers_count,
        language: repo.language || "Kotlin",
        updated_at: new Date(repo.updated_at).toLocaleDateString(),
      }));
      setRepos(sortedRepos);
    } catch (err: any) {
      setRepoError(err.message || "Failed to fetch repositories.");
      setRepos([]);
    } finally {
      setIsSearchingRepos(false);
    }
  };

  const selectRepo = (repo: GithubRepo) => {
    setSelectedRepoId(repo.id);
    setGithubUrl(repo.html_url);
  };

  const filteredRepos = repos.filter((r) =>
    r.name.toLowerCase().includes(repoSearchQuery.toLowerCase()) ||
    r.description.toLowerCase().includes(repoSearchQuery.toLowerCase())
  );

  return (
    <div id="upload-view-root" className="space-y-6 pb-24 animate-fade-in">
      {/* View Header */}
      <div>
        <h2 className="text-xl font-bold tracking-tight">Import Project</h2>
        <p className="text-xs text-neutral-400">Provide an Android ZIP package or GitHub repository</p>
      </div>

      {/* Selector Tabs (Apple Styled) */}
      <div
        id="upload-mode-selector"
        className={`p-1 rounded-xl flex gap-1 ${isDark ? "bg-[#1c1c1e]" : "bg-neutral-100"}`}
      >
        <button
          id="btn-mode-zip"
          onClick={() => setMode("zip")}
          className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all duration-300 ${
            mode === "zip"
              ? isDark
                ? "bg-neutral-800 text-white shadow-sm"
                : "bg-white text-neutral-900 shadow-sm"
              : "text-neutral-400 hover:text-neutral-500"
          }`}
        >
          ZIP Archive
        </button>
        <button
          id="btn-mode-github"
          onClick={() => setMode("github")}
          className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all duration-300 ${
            mode === "github"
              ? isDark
                ? "bg-neutral-800 text-white shadow-sm"
                : "bg-white text-neutral-900 shadow-sm"
              : "text-neutral-400 hover:text-neutral-500"
          }`}
        >
          GitHub URL
        </button>
      </div>

      {/* ZIP Upload Card */}
      {mode === "zip" && (
        <div id="zip-upload-section" className="space-y-4">
          <div
            id="drag-and-drop-container"
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={handleBrowseClick}
            className={`border-2 border-dashed rounded-3xl p-8 text-center flex flex-col items-center justify-center gap-4 cursor-pointer transition-all duration-300 relative overflow-hidden h-72 ${
              dragActive
                ? "border-[rgb(var(--accent-rgb))] bg-[rgba(var(--accent-rgb),0.04)]"
                : isDark
                ? "border-neutral-800 bg-[#1c1c1e]/20 hover:border-neutral-700"
                : "border-neutral-200 bg-neutral-50 hover:border-neutral-300"
            }`}
          >
            <input
              id="zip-file-input"
              ref={fileInputRef}
              type="file"
              accept=".zip"
              onChange={handleFileChange}
              className="hidden"
            />

            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300"
              style={{
                backgroundColor: isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)",
                color: "rgb(var(--accent-rgb))",
              }}
            >
              <UploadCloud size={28} />
            </div>

            {selectedFile ? (
              <div id="file-selected-details" className="space-y-1">
                <p className="text-xs font-bold truncate max-w-[280px] text-neutral-200">{selectedFile.name}</p>
                <p className="text-[10px] text-neutral-400 font-mono">{(selectedFile.size / (1024 * 1024)).toFixed(2)} MB</p>
              </div>
            ) : (
              <div id="upload-helper-text" className="space-y-1">
                <p className="text-xs font-semibold">Drag & drop Kotlin ZIP here</p>
                <p className="text-[10px] text-neutral-400">or tap to browse files (max 500MB)</p>
              </div>
            )}
          </div>

          {selectedFile && (
            <button
              id="btn-analyze-zip"
              onClick={handleZipSubmit}
              disabled={isAnalyzing}
              className="w-full py-3.5 rounded-2xl font-bold text-xs text-white transition-all active:scale-95 disabled:opacity-50"
              style={{ backgroundColor: "rgb(var(--accent-rgb))" }}
            >
              {isAnalyzing ? "Analyzing Project..." : "Analyze and Continue"}
            </button>
          )}
        </div>
      )}

      {/* GitHub Paste Card & Explorer */}
      {mode === "github" && (
        <div id="github-paste-section" className="space-y-5">
          {/* GitHub Explorer Connect Tool */}
          <div
            className={`p-5 rounded-3xl border text-left space-y-4 ${
              isDark ? "bg-[#1c1c1e]/40 border-neutral-800" : "bg-neutral-50/50 border-neutral-200"
            }`}
          >
            <div className="flex items-center gap-2 text-neutral-400 border-b border-neutral-800/40 pb-3">
              <Compass size={16} style={{ color: "rgb(var(--accent-rgb))" }} />
              <span className="text-xs font-bold tracking-wide uppercase">Connect & Select GitHub Repo</span>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={searchUser}
                onChange={(e) => setSearchUser(e.target.value)}
                placeholder="Enter GitHub Username/Org"
                className={`flex-1 text-xs px-3.5 h-10 rounded-xl outline-none border transition-all duration-300 ${
                  isDark
                    ? "bg-[#121214] border-neutral-800 focus:border-neutral-700 text-white"
                    : "bg-white border-neutral-200 focus:border-neutral-300 text-neutral-900"
                }`}
              />
              <button
                type="button"
                onClick={() => fetchUserRepos(searchUser)}
                disabled={isSearchingRepos || !searchUser.trim()}
                className="px-4 rounded-xl text-xs font-bold text-white transition-all active:scale-95 flex items-center justify-center gap-1.5 disabled:opacity-50"
                style={{ backgroundColor: "rgb(var(--accent-rgb))" }}
              >
                {isSearchingRepos ? (
                  <RefreshCw size={13} className="animate-spin" />
                ) : (
                  "Fetch"
                )}
              </button>
            </div>

            {/* Quick Chips */}
            <div className="flex flex-wrap gap-1.5">
              {popularUsers.map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => {
                    setSearchUser(u);
                    fetchUserRepos(u);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold border transition-all ${
                    searchUser === u
                      ? "bg-neutral-800 border-neutral-700 text-white"
                      : isDark
                      ? "bg-neutral-900/40 border-neutral-850 text-neutral-400 hover:text-neutral-300"
                      : "bg-neutral-100 border-neutral-200 text-neutral-600 hover:text-neutral-800"
                  }`}
                >
                  @{u}
                </button>
              ))}
            </div>

            {/* Repo List View */}
            {repos.length > 0 && (
              <div className="space-y-3 pt-2">
                <div className="relative">
                  <Search size={13} className="absolute left-3 top-2.5 text-neutral-500" />
                  <input
                    type="text"
                    value={repoSearchQuery}
                    onChange={(e) => setRepoSearchQuery(e.target.value)}
                    placeholder="Search fetched repositories..."
                    className={`w-full text-[11px] pl-8 pr-3 h-8.5 rounded-lg outline-none border transition-all duration-300 ${
                      isDark
                        ? "bg-[#121214] border-neutral-800 focus:border-neutral-700 text-white"
                        : "bg-white border-neutral-200 focus:border-neutral-300 text-neutral-900"
                    }`}
                  />
                </div>

                <div
                  className="max-h-[180px] overflow-y-auto space-y-2 pr-1 scrollbar-thin"
                  style={{ direction: "ltr" }}
                >
                  {filteredRepos.map((repo) => (
                    <div
                      key={repo.id}
                      onClick={() => selectRepo(repo)}
                      className={`p-3 rounded-2xl border text-left cursor-pointer transition-all duration-200 flex items-start justify-between gap-3 ${
                        selectedRepoId === repo.id
                          ? "border-emerald-500/40 bg-emerald-500/5"
                          : isDark
                          ? "bg-black/35 border-neutral-800 hover:border-neutral-700"
                          : "bg-white border-neutral-150 hover:border-neutral-250"
                      }`}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-xs truncate text-neutral-200">{repo.name}</span>
                          {selectedRepoId === repo.id && (
                            <span className="text-[9px] font-bold text-emerald-400 flex items-center gap-0.5">
                              <Check size={10} /> Selected
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-neutral-400 line-clamp-2 leading-relaxed">{repo.description}</p>
                        <div className="flex items-center gap-3 text-[9px] font-mono text-neutral-500">
                          <span className="flex items-center gap-0.5">
                            <Star size={9} className="text-amber-500" /> {repo.stargazers_count}
                          </span>
                          <span className="flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" /> {repo.language}
                          </span>
                          <span>Updated: {repo.updated_at}</span>
                        </div>
                      </div>
                      <ArrowRight size={12} className="text-neutral-500 self-center" />
                    </div>
                  ))}
                  {filteredRepos.length === 0 && (
                    <p className="text-[10px] text-neutral-500 text-center py-4">No repositories matched your search query.</p>
                  )}
                </div>
              </div>
            )}

            {repoError && (
              <p className="text-[10px] text-rose-400 font-medium">{repoError}</p>
            )}
          </div>

          <form onSubmit={handleGithubSubmit} className="space-y-4">
            <div
              className={`p-5 rounded-3xl border flex flex-col gap-4 ${
                isDark ? "bg-[#1c1c1e]/30 border-neutral-800" : "bg-neutral-50/50 border-neutral-200"
              }`}
            >
              <div className="flex items-center gap-2 text-neutral-400">
                <Github size={18} style={{ color: "rgb(var(--accent-rgb))" }} />
                <span className="text-xs font-bold tracking-wide">Cloning Selected Repository</span>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">Repository URL</label>
                <input
                  id="github-url-input"
                  type="text"
                  value={githubUrl}
                  onChange={(e) => {
                    setGithubUrl(e.target.value);
                    setSelectedRepoId(null);
                  }}
                  placeholder="https://github.com/username/project"
                  className={`w-full text-xs px-4 h-12 rounded-xl outline-none border transition-all duration-300 ${
                    isDark
                      ? "bg-[#121214] border-neutral-800 focus:border-neutral-700 text-white"
                      : "bg-white border-neutral-200 focus:border-neutral-300 text-neutral-900"
                  }`}
                  disabled={isAnalyzing}
                />
              </div>

              <p className="text-[10px] text-neutral-400 leading-relaxed">
                KotlinAPK automatically downloads the archive zip of the main/master branch, checks compatibility configurations, and prepares compilation logs.
              </p>
            </div>

            <button
              id="btn-analyze-github"
              type="submit"
              disabled={isAnalyzing || !githubUrl.trim()}
              className="w-full py-3.5 rounded-2xl font-bold text-xs text-white transition-all active:scale-95 disabled:opacity-50"
              style={{ backgroundColor: "rgb(var(--accent-rgb))" }}
            >
              {isAnalyzing ? "Cloning and Analyzing..." : "Clone & Analyze Repo"}
            </button>
          </form>
        </div>
      )}

      {/* Error Card */}
      {error && (
        <div
          id="upload-error-card"
          className="p-4 rounded-2xl border bg-rose-500/10 border-rose-500/20 text-rose-400 flex gap-3"
        >
          <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
          <div className="space-y-1 text-left">
            <h4 className="font-bold text-xs">Import Failed</h4>
            <p className="text-[10px] leading-relaxed opacity-90">{error}</p>
          </div>
        </div>
      )}

      {/* Supported specifications checklist */}
      <div
        id="features-grid"
        className={`p-4 rounded-2xl border ${
          isDark ? "bg-[#1c1c1e]/10 border-neutral-800" : "bg-neutral-50/20 border-neutral-200"
        }`}
      >
        <div className="flex items-center gap-1.5 mb-3">
          <Sparkles size={12} style={{ color: "rgb(var(--accent-rgb))" }} />
          <h3 className="font-bold text-[10px] uppercase tracking-wider text-neutral-400 font-mono">Supported Configurations</h3>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[10px] text-neutral-400">
          <div className="flex items-center gap-1.5">
            <span className="text-emerald-500">✔</span> Kotlin & Java Build Sources
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-emerald-500">✔</span> Jetpack Compose Projects
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-emerald-500">✔</span> Gradle Kotlin DSL (.kts)
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-emerald-500">✔</span> Multi-module architecture
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-emerald-500">✔</span> Groovy Gradle (.gradle)
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-emerald-500">✔</span> Automated dependency checker
          </div>
        </div>
      </div>
    </div>
  );
};
export default UploadView;
