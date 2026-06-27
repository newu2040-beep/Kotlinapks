import React from "react";
import { Home, Upload, Layers, Settings, Play } from "lucide-react";
import { useAppTheme } from "./ThemeContext.tsx";

interface BottomNavProps {
  activeTab: "home" | "upload" | "manager" | "settings";
  setActiveTab: (tab: "home" | "upload" | "manager" | "settings") => void;
  activeBuildId: string | null;
  buildProgress: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  setActiveTab,
  activeBuildId,
  buildProgress,
}) => {
  const { isDark } = useAppTheme();

  return (
    <div
      id="bottom-navigation-bar"
      className={`fixed bottom-0 left-0 right-0 z-50 max-w-md mx-auto h-20 border-t flex items-center justify-around px-6 glass-panel transition-all duration-300 ${
        isDark
          ? "bg-[#121214]/90 border-neutral-800 text-neutral-400"
          : "bg-white/90 border-neutral-100 text-neutral-500"
      }`}
      style={{
        boxShadow: "0 -4px 24px -1px rgba(0, 0, 0, 0.08)",
        borderRadius: "24px 24px 0 0",
      }}
    >
      <button
        id="nav-tab-home"
        onClick={() => setActiveTab("home")}
        className={`flex flex-col items-center justify-center gap-1.5 transition-all duration-200 relative ${
          activeTab === "home" ? "scale-105" : "opacity-70 hover:opacity-100"
        }`}
      >
        <Home
          size={22}
          style={{
            color: activeTab === "home" ? "rgb(var(--accent-rgb))" : "currentColor",
          }}
          className="transition-colors duration-200"
        />
        <span
          className="text-[10px] font-medium tracking-wide transition-colors duration-200"
          style={{
            color: activeTab === "home" ? "rgb(var(--accent-rgb))" : "currentColor",
          }}
        >
          Home
        </span>
        {activeTab === "home" && (
          <div
            className="absolute -bottom-2 w-5 h-1 rounded-full"
            style={{ backgroundColor: "rgb(var(--accent-rgb))" }}
          />
        )}
      </button>

      <button
        id="nav-tab-upload"
        onClick={() => setActiveTab("upload")}
        className={`flex flex-col items-center justify-center gap-1.5 transition-all duration-200 relative ${
          activeTab === "upload" ? "scale-105" : "opacity-70 hover:opacity-100"
        }`}
      >
        <Upload
          size={22}
          style={{
            color: activeTab === "upload" ? "rgb(var(--accent-rgb))" : "currentColor",
          }}
          className="transition-colors duration-200"
        />
        <span
          className="text-[10px] font-medium tracking-wide transition-colors duration-200"
          style={{
            color: activeTab === "upload" ? "rgb(var(--accent-rgb))" : "currentColor",
          }}
        >
          Upload
        </span>
        {activeTab === "upload" && (
          <div
            className="absolute -bottom-2 w-5 h-1 rounded-full"
            style={{ backgroundColor: "rgb(var(--accent-rgb))" }}
          />
        )}
      </button>

      {/* Dynamic compiler badge */}
      {activeBuildId && (
        <div className="relative -top-3 scale-95 flex items-center justify-center">
          <div
            className="absolute animate-ping rounded-full w-12 h-12 opacity-25"
            style={{ backgroundColor: "rgb(var(--accent-rgb))" }}
          />
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center shadow-lg cursor-pointer"
            style={{
              background: `conic-gradient(rgb(var(--accent-rgb)) ${buildProgress}%, transparent 0)`,
            }}
          >
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center ${
                isDark ? "bg-[#18181b]" : "bg-neutral-50"
              }`}
            >
              <Play
                size={14}
                className="animate-pulse"
                style={{ color: "rgb(var(--accent-rgb))" }}
              />
            </div>
          </div>
        </div>
      )}

      <button
        id="nav-tab-manager"
        onClick={() => setActiveTab("manager")}
        className={`flex flex-col items-center justify-center gap-1.5 transition-all duration-200 relative ${
          activeTab === "manager" ? "scale-105" : "opacity-70 hover:opacity-100"
        }`}
      >
        <Layers
          size={22}
          style={{
            color: activeTab === "manager" ? "rgb(var(--accent-rgb))" : "currentColor",
          }}
          className="transition-colors duration-200"
        />
        <span
          className="text-[10px] font-medium tracking-wide transition-colors duration-200"
          style={{
            color: activeTab === "manager" ? "rgb(var(--accent-rgb))" : "currentColor",
          }}
        >
          APKs
        </span>
        {activeTab === "manager" && (
          <div
            className="absolute -bottom-2 w-5 h-1 rounded-full"
            style={{ backgroundColor: "rgb(var(--accent-rgb))" }}
          />
        )}
      </button>

      <button
        id="nav-tab-settings"
        onClick={() => setActiveTab("settings")}
        className={`flex flex-col items-center justify-center gap-1.5 transition-all duration-200 relative ${
          activeTab === "settings" ? "scale-105" : "opacity-70 hover:opacity-100"
        }`}
      >
        <Settings
          size={22}
          style={{
            color: activeTab === "settings" ? "rgb(var(--accent-rgb))" : "currentColor",
          }}
          className="transition-colors duration-200"
        />
        <span
          className="text-[10px] font-medium tracking-wide transition-colors duration-200"
          style={{
            color: activeTab === "settings" ? "rgb(var(--accent-rgb))" : "currentColor",
          }}
        >
          Settings
        </span>
        {activeTab === "settings" && (
          <div
            className="absolute -bottom-2 w-5 h-1 rounded-full"
            style={{ backgroundColor: "rgb(var(--accent-rgb))" }}
          />
        )}
      </button>
    </div>
  );
};
export default BottomNav;
