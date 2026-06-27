import React, { useEffect, useRef } from "react";
import { Clock, Ban, Terminal, Sparkles } from "lucide-react";
import { useAppTheme } from "./ThemeContext.tsx";

interface BuildProgressViewProps {
  logs: string[];
  progress: number;
  eta: number;
  onCancelBuild: () => void;
  variant: "debug" | "release";
}

export const BuildProgressView: React.FC<BuildProgressViewProps> = ({
  logs,
  progress,
  eta,
  onCancelBuild,
  variant,
}) => {
  const { isDark } = useAppTheme();
  const logContainerRef = useRef<HTMLDivElement>(null);

  // Autoscroll compile logs
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div id="build-progress-container" className="space-y-6 pb-24 animate-fade-in">
      {/* Header */}
      <div className="text-center space-y-1.5">
        <h2 className="text-xl font-bold tracking-tight">Compiling Kotlin Project</h2>
        <p className="text-xs text-neutral-400">Packaging Android binaries ({variant.toUpperCase()} mode)</p>
      </div>

      {/* Large radial/linear modern animated progress bar */}
      <div
        id="animated-progress-card"
        className={`p-6 rounded-3xl border flex flex-col items-center justify-center gap-5 text-center relative overflow-hidden ${
          isDark ? "bg-[#1c1c1e]/40 border-neutral-800" : "bg-neutral-50/50 border-neutral-200"
        }`}
      >
        <div
          className="absolute -right-16 -top-16 w-32 h-32 rounded-full opacity-10 blur-xl"
          style={{ backgroundColor: "rgb(var(--accent-rgb))" }}
        />

        {/* Circular Percentage Dial */}
        <div className="relative w-32 h-32 flex items-center justify-center">
          <div
            className="absolute rounded-full w-full h-full border-4"
            style={{
              borderColor: isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.03)",
            }}
          />
          <div
            className="absolute rounded-full w-full h-full border-4 transition-all duration-300"
            style={{
              borderColor: "rgb(var(--accent-rgb))",
              clipPath: `polygon(50% 50%, -50% -50%, ${progress >= 25 ? "150% -50%" : "50% -50%"}, ${
                progress >= 50 ? "150% 150%" : "50% -50%"
              }, ${progress >= 75 ? "-50% 150%" : "50% -50%"}, ${progress >= 100 ? "-50% -50%" : "50% -50%"})`,
              transform: "rotate(45deg)",
            }}
          />
          <div className="flex flex-col items-center justify-center">
            <span className="text-3xl font-bold tracking-tight">{progress}%</span>
            <span className="text-[10px] uppercase font-mono tracking-wider text-neutral-500">Completed</span>
          </div>
        </div>

        {/* Status Indicators */}
        <div className="flex justify-around w-full text-xs font-mono">
          <div className="flex items-center gap-1.5">
            <Clock size={14} className="text-neutral-500" />
            <span>ETA: <strong className="text-neutral-200">{eta}s</strong></span>
          </div>
          <div className="flex items-center gap-1.5">
            <Terminal size={14} className="text-neutral-500" />
            <span>Step: <strong className="text-neutral-200">{Math.min(Math.ceil(progress / 7.1), 14)} / 14</strong></span>
          </div>
        </div>
      </div>

      {/* Realtime compilation log console */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-1.5">
            <Terminal size={12} style={{ color: "rgb(var(--accent-rgb))" }} />
            <h3 className="font-bold text-[10px] uppercase tracking-wider text-neutral-400 font-mono">Gradle Compiler Logs</h3>
          </div>
          <span className="text-[8px] font-mono uppercase bg-neutral-800 text-neutral-400 px-1.5 py-0.5 rounded tracking-wide animate-pulse">
            Active Pipe
          </span>
        </div>

        <div
          id="compile-logs-console"
          ref={logContainerRef}
          className="p-4 rounded-2xl border bg-black/85 border-neutral-900 text-[10px] font-mono leading-relaxed h-52 overflow-y-auto space-y-1.5 text-left text-neutral-300"
          style={{
            boxShadow: "inset 0 4px 12px rgba(0,0,0,0.8)",
          }}
        >
          {logs.map((log, lIdx) => (
            <div
              key={lIdx}
              className={`flex gap-2 transition-all duration-300 ${
                log.startsWith("❌")
                  ? "text-rose-400"
                  : log.startsWith("✅")
                  ? "text-emerald-400"
                  : "text-neutral-300"
              }`}
            >
              <span className="text-neutral-600 flex-shrink-0 select-none">[{lIdx + 1}]</span>
              <span className="whitespace-pre-wrap">{log}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <button
        id="btn-cancel-compilation"
        onClick={onCancelBuild}
        className={`w-full py-3.5 rounded-2xl font-bold text-xs border transition-all active:scale-95 flex items-center justify-center gap-2 ${
          isDark
            ? "border-neutral-800 bg-[#1c1c1e] text-neutral-400 hover:text-rose-400 hover:border-rose-950"
            : "border-neutral-200 bg-white text-neutral-600 hover:text-rose-500"
        }`}
      >
        <Ban size={14} /> Cancel Gradle Build
      </button>
    </div>
  );
};
export default BuildProgressView;
