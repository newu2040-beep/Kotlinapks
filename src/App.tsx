import { useState, useEffect } from "react";
import { ThemeProvider, useAppTheme } from "./components/ThemeContext.tsx";
import BottomNav from "./components/BottomNav.tsx";
import HomeView from "./components/HomeView.tsx";
import UploadView from "./components/UploadView.tsx";
import AnalyzerView from "./components/AnalyzerView.tsx";
import BuildProgressView from "./components/BuildProgressView.tsx";
import BuildResultView from "./components/BuildResultView.tsx";
import HistoryView from "./components/HistoryView.tsx";
import SettingsView from "./components/SettingsView.tsx";
import { BuildHistoryItem, ProjectAnalysis } from "./types.ts";
import { Sparkles, Terminal } from "lucide-react";

function KotlinAppContent() {
  const { isDark } = useAppTheme();
  const [activeTab, setActiveTab] = useState<"home" | "upload" | "manager" | "settings">("home");
  
  // Compiler state managers
  const [flowState, setFlowState] = useState<"dashboard" | "analyzed" | "building" | "result">("dashboard");
  const [projectId, setProjectId] = useState<string | null>(null);
  const [analysisDetails, setAnalysisDetails] = useState<ProjectAnalysis | null>(null);
  const [activeBuild, setActiveBuild] = useState<BuildHistoryItem | null>(null);
  
  // Real-time metrics
  const [buildLogs, setBuildLogs] = useState<string[]>([]);
  const [buildProgress, setBuildProgress] = useState(0);
  const [buildEta, setBuildEta] = useState(12);
  const [buildVariant, setBuildVariant] = useState<"debug" | "release">("debug");
  
  // Historical database lists
  const [buildsList, setBuildsList] = useState<BuildHistoryItem[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Keep interval reference for polling
  const [pollInterval, setPollInterval] = useState<NodeJS.Timeout | null>(null);

  // Sync with full-stack database on mount
  const fetchBuilds = async () => {
    try {
      const res = await fetch("/api/builds");
      if (res.ok) {
        const data = await res.json();
        setBuildsList(data);
      }
    } catch (err) {
      console.error("Failed to fetch builds list", err);
    }
  };

  useEffect(() => {
    fetchBuilds();
  }, []);

  // Cleanup compile polling on unmount
  useEffect(() => {
    return () => {
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [pollInterval]);

  // Handler: Analyze ZIP file upload
  const handleAnalyzeZip = async (file: File) => {
    setIsAnalyzing(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/analyze-zip", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "ZIP upload analysis failed.");
      }

      const data = await res.json();
      setProjectId(data.projectId);
      setAnalysisDetails(data.analysis);
      setFlowState("analyzed");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Handler: Analyze GitHub repository
  const handleAnalyzeGithub = async (url: string) => {
    setIsAnalyzing(true);
    setError(null);
    try {
      const res = await fetch("/api/analyze-github", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "GitHub repository cloning failed.");
      }

      const data = await res.json();
      setProjectId(data.projectId);
      setAnalysisDetails(data.analysis);
      setFlowState("analyzed");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Handler: Start compilation pipeline
  const handleStartBuild = async (variant: "debug" | "release") => {
    if (!projectId) return;
    setBuildVariant(variant);
    setFlowState("building");
    setBuildProgress(0);
    setBuildLogs(["🚀 Compile request received by KotlinAPK sandbox daemon..."]);
    
    try {
      const res = await fetch("/api/build", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId, variant }),
      });

      if (!res.ok) throw new Error("Build execution request failed.");

      const data = await res.json();
      const bId = data.buildId;
      setBuildEta(data.etaSeconds);

      // Start Polling logs
      const interval = setInterval(async () => {
        try {
          const statusRes = await fetch(`/api/build-status/${bId}`);
          if (!statusRes.ok) return;

          const buildItem: BuildHistoryItem = await statusRes.json();
          setBuildLogs(buildItem.logs);
          
          // Calculate realistic increments based on array length
          const percent = Math.min(Math.round((buildItem.logs.length / 15) * 100), 100);
          setBuildProgress(percent);
          setBuildEta((prev) => Math.max(prev - 1, 0));

          if (buildItem.status === "success" || buildItem.status === "failed") {
            clearInterval(interval);
            setActiveBuild(buildItem);
            setFlowState("result");
            fetchBuilds(); // Refresh database
          }
        } catch (pollErr) {
          console.error("Polling error", pollErr);
        }
      }, 1000);

      setPollInterval(interval);
    } catch (err) {
      console.error(err);
      setFlowState("dashboard");
    }
  };

  // Handler: Cancel compiled thread
  const handleCancelBuild = () => {
    if (pollInterval) {
      clearInterval(pollInterval);
      setPollInterval(null);
    }
    setFlowState("analyzed");
  };

  // Handler: Select item to view detail result card
  const handleSelectBuild = (build: BuildHistoryItem) => {
    setActiveBuild(build);
    setFlowState("result");
  };

  // Handler: Toggle favorite on historical build
  const handleToggleFavorite = async (id: string) => {
    try {
      const res = await fetch(`/api/build/${id}/toggle-favorite`, { method: "POST" });
      if (res.ok) {
        fetchBuilds();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handler: Rename build item
  const handleRenameBuild = async (id: string, newName: string) => {
    try {
      const res = await fetch(`/api/build/${id}/rename`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName }),
      });
      if (res.ok) {
        fetchBuilds();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handler: Delete compiled build
  const handleDeleteBuild = async (id: string) => {
    try {
      const res = await fetch(`/api/build/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchBuilds();
        if (activeBuild && activeBuild.id === id) {
          setFlowState("dashboard");
          setActiveTab("home");
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handler: Update custom specifications dynamically (minSdk, targetSdk, isSmoothOptimized)
  const handleUpdateSpecs = async (specs: { compileSdk?: number; minSdk?: number; targetSdk?: number; isSmoothOptimized?: boolean }) => {
    if (!projectId) return;
    try {
      const res = await fetch("/api/update-specs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId, ...specs }),
      });
      if (res.ok) {
        const data = await res.json();
        setAnalysisDetails(data.analysis);
      }
    } catch (err) {
      console.error("Failed to update project specs:", err);
    }
  };

  // Handler: Sandbox automated repair / missing files generator
  const handleAutoFix = async () => {
    if (!projectId) return;
    try {
      const res = await fetch("/api/auto-fix", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId }),
      });
      if (res.ok) {
        const data = await res.json();
        setAnalysisDetails(data.analysis);
      }
    } catch (err) {
      console.error("Sandbox auto repair failed:", err);
    }
  };

  // Handler: Clear build history
  const handleClearCache = async () => {
    // We clean local settings and trigger deletion of all items
    for (const b of buildsList) {
      await fetch(`/api/build/${b.id}`, { method: "DELETE" });
    }
    setBuildsList([]);
    setFlowState("dashboard");
    setActiveTab("home");
  };

  return (
    <div className="min-h-screen w-full bg-[#0c0c0e] text-neutral-100 flex items-center justify-center p-0 md:p-6 select-none font-sans overflow-hidden">
      {/* Immersive Apple iPhone frame mockup for desktop presentation */}
      <div
        id="phone-mockup-frame"
        className={`w-full h-screen md:max-w-md md:h-[840px] md:rounded-[48px] md:border-8 flex flex-col justify-between relative transition-all duration-300 md:shadow-[0_24px_64px_rgba(0,0,0,0.6)] ${
          isDark
            ? "bg-[#0f0f11] md:border-neutral-800 text-neutral-200"
            : "bg-neutral-50 md:border-neutral-300 text-neutral-900"
        }`}
      >
        {/* Notch / Status Bar simulator on desktop */}
        <div className="hidden md:flex items-center justify-between px-8 pt-4 pb-2 text-[10px] font-mono tracking-wider text-neutral-500 z-50">
          <span>09:41 AM</span>
          <div className="w-24 h-5 bg-black rounded-full absolute left-1/2 transform -translate-x-1/2 top-3 flex items-center justify-center">
            <div className="w-1.5 h-1.5 rounded-full bg-neutral-800 absolute right-4" />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[8px] border border-neutral-600 px-1 py-0 rounded">5G</span>
            <span>100%</span>
          </div>
        </div>

        {/* Scrollable Core Screen Canvas */}
        <div
          id="screen-scroll-canvas"
          className="flex-1 overflow-y-auto px-5 py-6 space-y-6 scrollbar-none"
          style={{ height: "calc(100% - 130px)" }}
        >
          {flowState === "dashboard" ? (
            <>
              {activeTab === "home" && (
                <HomeView
                  onNavigateToUpload={(mode) => {
                    setActiveTab("upload");
                  }}
                  recentBuilds={buildsList}
                  onSelectBuild={handleSelectBuild}
                  onDeleteBuild={handleDeleteBuild}
                  quickAnalyzeGithub={handleAnalyzeGithub}
                  isAnalyzing={isAnalyzing}
                />
              )}
              {activeTab === "upload" && (
                <UploadView
                  onAnalyzeZip={handleAnalyzeZip}
                  onAnalyzeGithub={handleAnalyzeGithub}
                  isAnalyzing={isAnalyzing}
                  error={error}
                />
              )}
              {activeTab === "manager" && (
                <HistoryView
                  builds={buildsList}
                  onSelectBuild={handleSelectBuild}
                  onDeleteBuild={handleDeleteBuild}
                  onRenameBuild={handleRenameBuild}
                  onToggleFavorite={handleToggleFavorite}
                />
              )}
              {activeTab === "settings" && <SettingsView onClearCache={handleClearCache} />}
            </>
          ) : flowState === "analyzed" && analysisDetails ? (
            <AnalyzerView
              analysis={analysisDetails}
              onStartBuild={handleStartBuild}
              isBuilding={flowState === "building"}
              onUpdateSpecs={handleUpdateSpecs}
              onAutoFix={handleAutoFix}
            />
          ) : flowState === "building" ? (
            <BuildProgressView
              logs={buildLogs}
              progress={buildProgress}
              eta={buildEta}
              onCancelBuild={handleCancelBuild}
              variant={buildVariant}
            />
          ) : flowState === "result" && activeBuild ? (
            <BuildResultView
              build={activeBuild}
              onRetry={() => handleStartBuild(buildVariant)}
              onNavigateHome={() => {
                setFlowState("dashboard");
                setActiveTab("home");
              }}
            />
          ) : null}
        </div>

        {/* Global Floating Toast indicators */}
        {isAnalyzing && (
          <div className="absolute top-16 left-4 right-4 z-50 p-4 rounded-2xl glass-panel bg-neutral-900/90 text-xs font-mono border border-neutral-800 flex items-center gap-3 animate-slide-down">
            <Terminal size={14} className="text-emerald-500 animate-pulse" />
            <div className="flex-1 text-left">
              <span className="font-bold block text-neutral-200">Analyzing Project FileTree</span>
              <span className="text-[10px] text-neutral-500">Executing diagnostics with Gemini AI</span>
            </div>
          </div>
        )}

        {/* Dynamic bottom Navigation Bar */}
        <BottomNav
          activeTab={activeTab}
          setActiveTab={(tab) => {
            setFlowState("dashboard");
            setActiveTab(tab);
          }}
          activeBuildId={flowState === "building" ? "compile" : null}
          buildProgress={buildProgress}
        />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <KotlinAppContent />
    </ThemeProvider>
  );
}
