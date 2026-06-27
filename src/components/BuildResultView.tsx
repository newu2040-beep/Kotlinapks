import React, { useState } from "react";
import { CheckCircle2, XCircle, Download, Share2, Copy, Check, RefreshCw, QrCode, Smartphone, Info } from "lucide-react";
import { useAppTheme } from "./ThemeContext.tsx";
import { BuildHistoryItem } from "../types.ts";

interface BuildResultViewProps {
  build: BuildHistoryItem;
  onRetry: () => void;
  onNavigateHome: () => void;
}

export const BuildResultView: React.FC<BuildResultViewProps> = ({
  build,
  onRetry,
  onNavigateHome,
}) => {
  const { isDark } = useAppTheme();
  const [copiedLogs, setCopiedLogs] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [showInstallGuide, setShowInstallGuide] = useState(false);

  const handleCopyLogs = () => {
    navigator.clipboard.writeText(build.logs.join("\n"));
    setCopiedLogs(true);
    setTimeout(() => setCopiedLogs(false), 2000);
  };

  const handleShare = () => {
    const installUrl = window.location.origin + `/api/apk/${build.id}`;
    navigator.clipboard.writeText(installUrl);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2000);
  };

  const isSuccess = build.status === "success";

  return (
    <div id="build-result-container" className="space-y-6 pb-24 animate-fade-in text-left">
      {/* Dynamic Success / Failure Screen */}
      {isSuccess ? (
        <div id="build-success-wrapper" className="space-y-6">
          {/* Large dynamic success badge */}
          <div className="text-center py-6 space-y-3.5">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-emerald-500/10 text-emerald-500 animate-bounce">
              <CheckCircle2 size={48} fill="currentColor" className="text-black dark:text-emerald-500 dark:fill-none" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight text-neutral-200">Build Successful!</h2>
              <p className="text-xs text-neutral-400">Your Debug APK is ready for installation.</p>
            </div>
          </div>

          {/* Core Build Specs */}
          <div
            className={`p-5 rounded-3xl border space-y-4 ${
              isDark ? "bg-[#1c1c1e]/40 border-neutral-800" : "bg-neutral-50/50 border-neutral-200"
            }`}
          >
            <div className="flex items-center gap-2 text-neutral-400 border-b border-neutral-800/40 pb-3">
              <Smartphone size={16} style={{ color: "rgb(var(--accent-rgb))" }} />
              <span className="text-xs font-bold tracking-wide uppercase">APK Package Details</span>
            </div>

            <div className="grid grid-cols-2 gap-y-4 text-xs font-mono">
              <div className="col-span-2">
                <span className="text-[10px] text-neutral-500 block font-sans">APK File Name</span>
                <span className="text-neutral-200 truncate block text-sm font-bold font-sans">
                  {build.name.replace(/[^a-zA-Z0-9]/g, "_")}-{build.version}-debug.apk
                </span>
              </div>
              <div>
                <span className="text-[10px] text-neutral-500 block font-sans">Version Name</span>
                <span className="text-neutral-200">{build.version}</span>
              </div>
              <div>
                <span className="text-[10px] text-neutral-500 block font-sans">Package Size</span>
                <span className="text-neutral-200">{build.size}</span>
              </div>
              <div className="col-span-2">
                <span className="text-[10px] text-neutral-500 block font-sans">Application ID (Package)</span>
                <span className="text-neutral-200 break-all">{build.packageName}</span>
              </div>
              <div>
                <span className="text-[10px] text-neutral-500 block font-sans">Compiler Time</span>
                <span className="text-neutral-200">{build.buildTime}</span>
              </div>
              <div>
                <span className="text-[10px] text-neutral-500 block font-sans">Signature</span>
                <span className="text-emerald-500 text-[10px] font-bold">Android Debug Key</span>
              </div>
            </div>
          </div>

          {/* Action trigger buttons */}
          <div id="build-success-actions" className="grid grid-cols-2 gap-3.5">
            <a
              id="download-apk-link"
              href={`/api/apk/${build.id}`}
              className="col-span-2 py-4 rounded-2xl font-bold text-xs text-white text-center flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-md"
              style={{ backgroundColor: "rgb(var(--accent-rgb))" }}
            >
              <Download size={14} /> Download APK File
            </a>

            <button
              id="btn-install-helper"
              onClick={() => setShowInstallGuide(true)}
              className={`py-3.5 rounded-2xl font-bold text-xs border transition-all active:scale-95 flex items-center justify-center gap-2 ${
                isDark ? "bg-[#1c1c1e] border-neutral-800 text-neutral-300" : "bg-neutral-50 border-neutral-200 text-neutral-700"
              }`}
            >
              <Smartphone size={14} /> Installation Guide
            </button>

            <button
              id="btn-share-apk"
              onClick={handleShare}
              className={`py-3.5 rounded-2xl font-bold text-xs border transition-all active:scale-95 flex items-center justify-center gap-2 ${
                isDark ? "bg-[#1c1c1e] border-neutral-800 text-neutral-300" : "bg-neutral-50 border-neutral-200 text-neutral-700"
              }`}
            >
              {copiedShare ? (
                <>
                  <Check size={14} className="text-emerald-500" /> Copied Link
                </>
              ) : (
                <>
                  <Share2 size={14} /> Share Link
                </>
              )}
            </button>
          </div>

          {/* Custom vector QR Code scan banner */}
          <div
            className={`p-5 rounded-3xl border flex flex-col items-center justify-center gap-4 text-center ${
              isDark ? "bg-[#1c1c1e]/20 border-neutral-800" : "bg-neutral-50/30 border-neutral-200"
            }`}
          >
            <div className="flex items-center gap-1.5 self-start text-neutral-400">
              <QrCode size={14} style={{ color: "rgb(var(--accent-rgb))" }} />
              <span className="text-[10px] font-mono uppercase tracking-wider">Over-the-Air Installer</span>
            </div>

            {/* Custom SVG stylized mock QR code */}
            <div className="p-3 bg-white rounded-2xl shadow-sm inline-block">
              <svg width="120" height="120" viewBox="0 0 100 100" className="text-black">
                {/* QR corners */}
                <rect x="0" y="0" width="24" height="24" fill="currentColor" rx="2" />
                <rect x="4" y="4" width="16" height="16" fill="white" rx="1" />
                <rect x="8" y="8" width="8" height="8" fill="currentColor" rx="0.5" />

                <rect x="76" y="0" width="24" height="24" fill="currentColor" rx="2" />
                <rect x="80" y="4" width="16" height="16" fill="white" rx="1" />
                <rect x="84" y="8" width="8" height="8" fill="currentColor" rx="0.5" />

                <rect x="0" y="76" width="24" height="24" fill="currentColor" rx="2" />
                <rect x="4" y="80" width="16" height="16" fill="white" rx="1" />
                <rect x="8" y="84" width="8" height="8" fill="currentColor" rx="0.5" />

                {/* Random blocks representing data payload */}
                <rect x="36" y="4" width="8" height="8" fill="currentColor" />
                <rect x="52" y="0" width="12" height="4" fill="currentColor" />
                <rect x="48" y="12" width="16" height="8" fill="currentColor" />
                <rect x="12" y="32" width="12" height="12" fill="currentColor" />
                <rect x="32" y="32" width="16" height="4" fill="currentColor" />
                <rect x="56" y="36" width="24" height="8" fill="currentColor" />
                <rect x="88" y="32" width="8" height="12" fill="currentColor" />
                <rect x="8" y="52" width="16" height="8" fill="currentColor" />
                <rect x="36" y="48" width="8" height="16" fill="currentColor" />
                <rect x="56" y="52" width="12" height="12" fill="currentColor" />
                <rect x="76" y="48" width="16" height="8" fill="currentColor" />
                <rect x="32" y="76" width="12" height="12" fill="currentColor" />
                <rect x="52" y="84" width="16" height="12" fill="currentColor" />
                <rect x="76" y="76" width="8" height="16" fill="currentColor" />
                <rect x="88" y="88" width="12" height="8" fill="currentColor" />
              </svg>
            </div>
            <p className="text-[10px] text-neutral-400 max-w-[220px]">
              Scan this QR code with your Android camera to quickly download the APK directly onto your test device.
            </p>
          </div>

          {/* Log backup copier */}
          <button
            id="btn-copy-build-logs"
            onClick={handleCopyLogs}
            className={`w-full py-3 rounded-xl text-xs font-semibold border transition-all active:scale-95 flex items-center justify-center gap-2 ${
              isDark ? "bg-[#1c1c1e] border-neutral-800 text-neutral-400" : "bg-neutral-50 border-neutral-200 text-neutral-600"
            }`}
          >
            {copiedLogs ? (
              <>
                <Check size={14} className="text-emerald-500" /> Copied Build Log
              </>
            ) : (
              <>
                <Copy size={14} /> Copy Compiler Logs
              </>
            )}
          </button>
        </div>
      ) : (
        /* Failure Screen */
        <div id="build-failure-wrapper" className="space-y-6">
          <div className="text-center py-6 space-y-3.5">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-rose-500/10 text-rose-500">
              <XCircle size={48} fill="currentColor" className="text-black dark:text-rose-500 dark:fill-none" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight">Compilation Failed</h2>
              <p className="text-xs text-rose-400">Gradle finished with non-zero exit code.</p>
            </div>
          </div>

          <div
            className={`p-5 rounded-3xl border text-left space-y-4 ${
              isDark ? "bg-[#1c1c1e]/40 border-neutral-800" : "bg-neutral-50/50 border-neutral-200"
            }`}
          >
            <div className="flex items-center gap-2 text-rose-400">
              <Info size={16} />
              <h3 className="text-xs font-bold tracking-wide uppercase">Diagnostics Summary</h3>
            </div>

            <p className="text-xs text-neutral-300 leading-relaxed font-mono bg-black/40 p-3 rounded-xl border border-neutral-900">
              {build.errorDetails || "Error code: Gradle task compileDebugKotlin failed."}
            </p>
          </div>

          {/* Recommendation / Retry actions */}
          <div className="space-y-3">
            <button
              id="btn-retry-build"
              onClick={onRetry}
              className="w-full py-4 rounded-2xl font-bold text-xs text-white flex items-center justify-center gap-2 transition-transform active:scale-95"
              style={{ backgroundColor: "rgb(var(--accent-rgb))" }}
            >
              <RefreshCw size={14} /> Retry Compilation
            </button>

            <button
              id="btn-fail-back-home"
              onClick={onNavigateHome}
              className={`w-full py-3.5 rounded-2xl font-bold text-xs border transition-all active:scale-95 flex items-center justify-center gap-2 ${
                isDark ? "bg-[#1c1c1e] border-neutral-800 text-neutral-400" : "bg-neutral-50 border-neutral-200 text-neutral-600"
              }`}
            >
              Back to Home
            </button>
          </div>
        </div>
      )}

      {/* Installation Guide Modal (Apple Styled bottom sheet) */}
      {showInstallGuide && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 transition-opacity">
          <div className="fixed inset-0" onClick={() => setShowInstallGuide(false)} />
          <div
            className={`w-full max-w-md p-6 rounded-t-3xl space-y-4 relative z-10 animate-slide-up text-left ${
              isDark ? "bg-[#1c1c1e]" : "bg-white"
            }`}
            style={{
              boxShadow: "0 -8px 32px rgba(0,0,0,0.3)",
            }}
          >
            <div className="w-12 h-1.5 bg-neutral-700 rounded-full mx-auto" />
            
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-sm text-neutral-200">Android Installation Guide</h3>
              <button
                onClick={() => setShowInstallGuide(false)}
                className="text-xs text-neutral-500 hover:text-neutral-400"
              >
                Close
              </button>
            </div>

            <div className="space-y-3.5 text-xs text-neutral-400">
              <div className="flex gap-3">
                <span className="w-6 h-6 rounded-lg bg-neutral-800 text-neutral-200 flex items-center justify-center font-bold">1</span>
                <p className="flex-1">
                  <strong>Download:</strong> Tap the <em>Download APK</em> button above to download the compiled binary onto your Android device.
                </p>
              </div>

              <div className="flex gap-3">
                <span className="w-6 h-6 rounded-lg bg-neutral-800 text-neutral-200 flex items-center justify-center font-bold">2</span>
                <p className="flex-1">
                  <strong>Enable Unknown Sources:</strong> Go to <em>Settings</em> &gt; <em>Apps</em> &gt; <em>Special App Access</em> &gt; <em>Install Unknown Apps</em> and allow your web browser (e.g. Chrome) to install files.
                </p>
              </div>

              <div className="flex gap-3">
                <span className="w-6 h-6 rounded-lg bg-neutral-800 text-neutral-200 flex items-center justify-center font-bold">3</span>
                <p className="flex-1">
                  <strong>Install and Play:</strong> Tap the downloaded file in your browser or files app, and choose <strong>Install</strong> when prompted.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default BuildResultView;
