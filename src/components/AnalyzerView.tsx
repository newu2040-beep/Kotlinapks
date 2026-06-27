import React, { useState } from "react";
import { Play, Copy, Check, ShieldAlert, Cpu, AlertTriangle, HelpCircle, Code, Settings, Sparkles, Wand2, CheckCircle, RefreshCw } from "lucide-react";
import { useAppTheme } from "./ThemeContext.tsx";
import { ProjectAnalysis, FixSuggestion } from "../types.ts";

interface AnalyzerViewProps {
  analysis: ProjectAnalysis;
  onStartBuild: (variant: "debug" | "release") => void;
  isBuilding: boolean;
  onUpdateSpecs: (specs: { compileSdk?: number; minSdk?: number; targetSdk?: number; isSmoothOptimized?: boolean }) => void;
  onAutoFix: () => void;
}

interface SdkVersionOption {
  api: number;
  name: string;
  share: string;
}

export const AnalyzerView: React.FC<AnalyzerViewProps> = ({
  analysis,
  onStartBuild,
  isBuilding,
  onUpdateSpecs,
  onAutoFix,
}) => {
  const { isDark } = useAppTheme();
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [buildVariant, setBuildVariant] = useState<"debug" | "release">("debug");
  const [isRepairing, setIsRepairing] = useState(false);

  // SDK Versions lists
  const minSdkOptions: SdkVersionOption[] = [
    { api: 21, name: "Android 5.0 (Lollipop)", share: "99.5%" },
    { api: 23, name: "Android 6.0 (Marshmallow)", share: "98.2%" },
    { api: 24, name: "Android 7.0 (Nougat)", share: "97.1%" },
    { api: 26, name: "Android 8.0 (Oreo)", share: "94.5%" },
    { api: 28, name: "Android 9.0 (Pie)", share: "91.0%" },
    { api: 29, name: "Android 10 (Quince)", share: "86.2%" },
    { api: 30, name: "Android 11 (Red Velvet)", share: "78.0%" },
    { api: 31, name: "Android 12 (Snow Cone)", share: "65.4%" },
    { api: 33, name: "Android 13 (Tiramisu)", share: "45.0%" },
    { api: 34, name: "Android 14 (Upside Down)", share: "30.0%" },
    { api: 35, name: "Android 15 (Vanilla)", share: "8.5%" },
  ];

  const targetSdkOptions: SdkVersionOption[] = [
    { api: 28, name: "Android 9.0 (Pie)", share: "Legacy compatibility standard" },
    { api: 29, name: "Android 10 (Quince)", share: "Pre-scoped storage standard" },
    { api: 30, name: "Android 11 (Red Velvet)", share: "Refined permission standard" },
    { api: 31, name: "Android 12 (Snow Cone)", share: "Material You framework base" },
    { api: 33, name: "Android 13 (Tiramisu)", share: "Modern API level" },
    { api: 34, name: "Android 14 (Upside Down Cake)", share: "Google Play release minimum requirement" },
    { api: 35, name: "Android 15 (Vanilla Ice Cream)", share: "Latest edge-runtime features" },
  ];

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 1500);
  };

  const handleAutoRepairClick = async () => {
    setIsRepairing(true);
    // Add brief elegant feedback delays
    setTimeout(() => {
      onAutoFix();
      setIsRepairing(false);
    }, 1200);
  };

  // Generate automated suggestions based on errors
  const getFixSuggestions = (errors: string[]): FixSuggestion[] => {
    return errors.map((err) => {
      if (err.toLowerCase().includes("wrapper") || err.toLowerCase().includes("gradlew")) {
        return {
          problem: "Missing Gradle Wrapper (gradlew)",
          why: "The build system cannot consistently compile without the explicit Gradle wrapper binaries. Compiling on local/remote environments requires gradlew.",
          fix: "Generate Gradle Wrapper directly from Android Studio or local CLI:",
          solution: "gradle wrapper --gradle-version 8.2",
          command: "gradle wrapper --gradle-version 8.2",
        };
      }
      if (err.toLowerCase().includes("manifest") || err.toLowerCase().includes("androidmanifest")) {
        return {
          problem: "Missing AndroidManifest.xml",
          why: "Every Android package must declare a root AndroidManifest.xml inside 'app/src/main/' to specify application configurations, entry points, and package descriptors.",
          fix: "Create a simple manifest file in app/src/main/AndroidManifest.xml:",
          solution: `<manifest xmlns:android="http://schemas.android.com/apk/res/android"\n    package="${analysis.namespace || "com.example"}">\n    <application android:label="KotlinApp">\n    </application>\n</manifest>`,
        };
      }
      if (err.toLowerCase().includes("build.gradle")) {
        return {
          problem: "Missing build.gradle / build.gradle.kts",
          why: "Gradle requires a module-level build configuration to resolve dependencies, setup compileSdk versions, and load the Android Gradle compilation plugins.",
          fix: "Initialize a standard build.gradle.kts in your app module:",
          solution: `plugins {\n    id("com.android.application")\n    id("org.jetbrains.kotlin.android")\n}\n\nandroid {\n    namespace = "${analysis.namespace || "com.example"}"\n    compileSdk = 34\n}`,
        };
      }
      return {
        problem: "Invalid Configuration Detected",
        why: "There is an issue with directory layouts or gradle sync parameters that stops compiled DEX outputs.",
        fix: "Try synchronizing your project with Gradle Files and verifying structure:",
        solution: "./gradlew clean build --refresh-dependencies",
        command: "./gradlew clean build",
      };
    });
  };

  const suggestions = getFixSuggestions(analysis.errors);
  const hasErrors = analysis.errors.length > 0;

  // Automated detection logic for compatibility checks
  const getCompatibilityScore = () => {
    if (analysis.targetSdk < analysis.minSdk) {
      return {
        status: "critical",
        label: "Invalid Target/Min Ratio",
        desc: "Your Target SDK is lower than your Min SDK! This violates standard Gradle constraints and will fail compilations.",
        color: "text-rose-400 bg-rose-500/10 border-rose-500/20",
      };
    }
    if (analysis.minSdk >= 31) {
      return {
        status: "warning",
        label: "Modern Devices Only (Strict)",
        desc: "Requires Android 12+. Less than 65% of active global devices will be able to run this application.",
        color: "text-amber-400 bg-amber-500/10 border-amber-500/20",
      };
    }
    if (analysis.minSdk >= 26) {
      return {
        status: "good",
        label: "Balanced Compatibility",
        desc: "Provides coverage for over 91% of active smartphones. Supports modern hardware and layout profiles.",
        color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
      };
    }
    return {
      status: "excellent",
      label: "Excellent Legacy Coverage",
      desc: "Supports virtually every active device worldwide (99.5%+). Backwards-compatible to Lollipop legacy runtimes.",
      color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    };
  };

  const rating = getCompatibilityScore();

  return (
    <div id="analyzer-view-container" className="space-y-6 pb-24 animate-fade-in">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold tracking-tight">Project Analyzer</h2>
        <p className="text-xs text-neutral-400">Pre-build configuration and validation report</p>
      </div>

      {/* Diagnostics / Error Cards */}
      {hasErrors ? (
        <div id="errors-diagnostics-section" className="space-y-4">
          <div className="p-4 rounded-2xl border bg-rose-500/10 border-rose-500/20 text-rose-400 flex gap-3">
            <ShieldAlert size={20} className="flex-shrink-0 mt-0.5 animate-pulse" />
            <div className="text-left space-y-1">
              <h4 className="font-bold text-sm">Build Blocked</h4>
              <p className="text-xs leading-relaxed opacity-90">
                KotlinAPK detected blocking issues. Tap the automated repair engine below to resolve instantly.
              </p>
            </div>
          </div>

          {/* Interactive Automated Sandbox File Generator (Auto-fix!) */}
          <button
            id="btn-auto-fix-repairs"
            onClick={handleAutoRepairClick}
            disabled={isRepairing}
            className="w-full py-4 rounded-2xl font-bold text-xs text-white transition-all active:scale-95 flex items-center justify-center gap-2 border shadow-md relative overflow-hidden group bg-gradient-to-r from-emerald-600 to-teal-500 border-emerald-500/30"
          >
            {isRepairing ? (
              <>
                <RefreshCw size={14} className="animate-spin" />
                Fixing Structure & Generating Manifest/gradlew...
              </>
            ) : (
              <>
                <Wand2 size={14} className="group-hover:rotate-12 transition-transform duration-300" />
                🛠️ Run Auto-Repair (In Sandbox Memory)
              </>
            )}
          </button>

          <div className="space-y-4">
            {suggestions.map((s, idx) => (
              <div
                key={idx}
                className={`p-5 rounded-2xl border space-y-4 text-left ${
                  isDark ? "bg-[#1c1c1e]" : "bg-neutral-50"
                }`}
              >
                {/* Header */}
                <div className="flex items-center gap-2">
                  <AlertTriangle size={16} className="text-rose-500" />
                  <h4 className="font-bold text-sm text-neutral-200">{s.problem}</h4>
                </div>

                {/* Why */}
                <div className="space-y-1 text-xs">
                  <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-wider block">Why this matters:</span>
                  <p className="text-neutral-400 leading-relaxed">{s.why}</p>
                </div>

                {/* How to fix */}
                <div className="space-y-2">
                  <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-wider block">How to fix:</span>
                  <p className="text-xs text-neutral-300 leading-relaxed">{s.fix}</p>

                  {/* Solution Block */}
                  <div
                    className={`p-3.5 rounded-xl border relative flex justify-between items-center ${
                      isDark ? "bg-[#121214] border-neutral-900" : "bg-white border-neutral-100"
                    }`}
                  >
                    <pre className="text-[10px] font-mono leading-relaxed overflow-x-auto whitespace-pre-wrap max-w-[240px] text-emerald-400">
                      <code>{s.solution}</code>
                    </pre>
                    <button
                      id={`copy-fix-${idx}`}
                      onClick={() => handleCopy(s.command || s.solution, idx)}
                      className={`p-2 rounded-lg transition-all active:scale-95 ${
                        isDark ? "bg-neutral-800 text-neutral-400" : "bg-neutral-100 text-neutral-500"
                      }`}
                    >
                      {copiedIndex === idx ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Pristine Specifications Layout */
        <div id="project-specs-section" className="space-y-5">
          {/* Card: Identity Specs */}
          <div
            className={`p-5 rounded-3xl border text-left space-y-4 ${
              isDark ? "bg-[#1c1c1e]/30 border-neutral-800" : "bg-neutral-50/50 border-neutral-200"
            }`}
          >
            <div className="flex items-center gap-2 text-neutral-400 border-b border-neutral-800/40 pb-3">
              <Cpu size={16} style={{ color: "rgb(var(--accent-rgb))" }} />
              <span className="text-xs font-bold tracking-wide uppercase">Core Configurations</span>
            </div>

            <div className="grid grid-cols-2 gap-y-4 text-xs font-mono">
              <div>
                <span className="text-[10px] text-neutral-500 block uppercase font-sans tracking-wide">Project Name</span>
                <span className="text-neutral-200 font-sans font-bold text-sm truncate max-w-[140px] block">{analysis.name}</span>
              </div>
              <div>
                <span className="text-[10px] text-neutral-500 block uppercase font-sans tracking-wide">Namespace</span>
                <span className="text-neutral-200 truncate max-w-[140px] block">{analysis.namespace}</span>
              </div>
              <div>
                <span className="text-[10px] text-neutral-500 block uppercase font-sans tracking-wide">Kotlin version</span>
                <span className="text-neutral-200">{analysis.kotlinVersion}</span>
              </div>
              <div>
                <span className="text-[10px] text-neutral-500 block uppercase font-sans tracking-wide">Gradle version</span>
                <span className="text-neutral-200">{analysis.gradleVersion}</span>
              </div>
            </div>
          </div>

          {/* New Panel: MANUAL ANDROID VERSION COMPATIBILITY SELECTOR */}
          <div
            className={`p-5 rounded-3xl border text-left space-y-4 ${
              isDark ? "bg-[#1c1c1e]/30 border-neutral-800" : "bg-neutral-50/50 border-neutral-200"
            }`}
          >
            <div className="flex items-center gap-2 text-neutral-400 border-b border-neutral-800/40 pb-3">
              <Settings size={15} style={{ color: "rgb(var(--accent-rgb))" }} />
              <span className="text-xs font-bold tracking-wide uppercase">Compatibility Matrix</span>
            </div>

            {/* Select minSdk */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase tracking-wider text-neutral-500 block">Minimum Android Version (minSdk)</label>
              <select
                value={analysis.minSdk}
                onChange={(e) => onUpdateSpecs({ minSdk: Number(e.target.value) })}
                className={`w-full text-xs px-3 h-10 rounded-xl outline-none border transition-all duration-300 ${
                  isDark
                    ? "bg-[#121214] border-neutral-800 focus:border-neutral-700 text-white"
                    : "bg-white border-neutral-200 focus:border-neutral-300 text-neutral-900"
                }`}
              >
                {minSdkOptions.map((opt) => (
                  <option key={opt.api} value={opt.api}>
                    API {opt.api} - {opt.name} ({opt.share} Coverage)
                  </option>
                ))}
              </select>
            </div>

            {/* Select targetSdk */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase tracking-wider text-neutral-500 block">Target SDK Version (targetSdk)</label>
              <select
                value={analysis.targetSdk}
                onChange={(e) => onUpdateSpecs({ targetSdk: Number(e.target.value) })}
                className={`w-full text-xs px-3 h-10 rounded-xl outline-none border transition-all duration-300 ${
                  isDark
                    ? "bg-[#121214] border-neutral-800 focus:border-neutral-700 text-white"
                    : "bg-white border-neutral-200 focus:border-neutral-300 text-neutral-900"
                }`}
              >
                {targetSdkOptions.map((opt) => (
                  <option key={opt.api} value={opt.api}>
                    API {opt.api} - {opt.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Dynamic Live Automated Performance / Compatibility Score */}
            <div className={`p-4 rounded-2xl border ${rating.color} text-left space-y-1`}>
              <div className="flex items-center gap-1.5">
                <Sparkles size={12} />
                <span className="text-[10px] font-bold uppercase tracking-wide">{rating.label}</span>
              </div>
              <p className="text-[10px] leading-relaxed opacity-95">{rating.desc}</p>
            </div>
          </div>

          {/* New Panel: SMOOTH DEVICE COMPATIBLE & BYTECODE OPTIMIZER ENGINE */}
          <div
            className={`p-5 rounded-3xl border text-left space-y-4 ${
              isDark ? "bg-[#1c1c1e]/30 border-neutral-800" : "bg-neutral-50/50 border-neutral-200"
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5">
                  <Sparkles size={14} className="text-emerald-400" />
                  <span className="text-xs font-bold tracking-wide text-neutral-200">Smooth Device Compatibility Engine</span>
                </div>
                <p className="text-[10px] text-neutral-400 leading-relaxed">
                  Enables byte-code pre-indexing, R8 layout shrinkers, and resource minimization. Automatically produces a smoother, faster compiling APK backwards-compatible with standard Android runtimes.
                </p>
              </div>

              {/* iOS Styled Premium Toggle Switch */}
              <button
                type="button"
                role="switch"
                aria-checked={!!analysis.isSmoothOptimized}
                onClick={() => onUpdateSpecs({ isSmoothOptimized: !analysis.isSmoothOptimized })}
                className={`w-12 h-6.5 rounded-full p-0.5 transition-colors duration-300 focus:outline-none flex-shrink-0 ${
                  analysis.isSmoothOptimized ? "bg-emerald-500" : "bg-neutral-800"
                }`}
              >
                <div
                  className={`bg-white w-5.5 h-5.5 rounded-full shadow-md transform transition-transform duration-300 ${
                    analysis.isSmoothOptimized ? "translate-x-5.5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            {analysis.isSmoothOptimized && (
              <div className="p-3 bg-emerald-500/5 border border-emerald-500/10 text-emerald-400 rounded-xl text-[10px] font-mono flex items-center gap-2">
                <CheckCircle size={12} className="text-emerald-400" />
                <span>Compiler optimization: R8 byte-shrinker & Proguard rules engaged.</span>
              </div>
            )}
          </div>

          {/* Card: Features & Stack */}
          <div
            className={`p-5 rounded-3xl border text-left space-y-4 ${
              isDark ? "bg-[#1c1c1e]/30 border-neutral-800" : "bg-neutral-50/50 border-neutral-200"
            }`}
          >
            <div className="flex items-center gap-2 text-neutral-400 border-b border-neutral-800/40 pb-3">
              <Code size={16} style={{ color: "rgb(var(--accent-rgb))" }} />
              <span className="text-xs font-bold tracking-wide uppercase">Compiler Capabilities</span>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-neutral-400">Jetpack Compose UI</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    analysis.isCompose
                      ? "bg-emerald-500/10 text-emerald-500"
                      : "bg-neutral-500/10 text-neutral-400"
                  }`}
                >
                  {analysis.isCompose ? "ACTIVE" : "INACTIVE"}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-neutral-400">Gradle Wrapper Bundle</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    analysis.hasWrapper
                      ? "bg-emerald-500/10 text-emerald-500"
                      : "bg-amber-500/10 text-amber-500"
                  }`}
                >
                  {analysis.hasWrapper ? "DETECTED" : "MISSING"}
                </span>
              </div>

              <div className="space-y-1.5">
                <span className="text-[10px] text-neutral-500 block uppercase font-sans tracking-wide">Declared Permissions</span>
                <div className="flex flex-wrap gap-1">
                  {analysis.permissions.map((perm, pIdx) => (
                    <span
                      key={pIdx}
                      className="px-2 py-1 rounded-lg text-[9px] font-mono bg-neutral-800 text-neutral-300 border border-neutral-800/60"
                    >
                      {perm.replace("android.permission.", "")}
                    </span>
                  ))}
                  {analysis.permissions.length === 0 && (
                    <span className="text-[10px] text-neutral-500">No special permissions requested.</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Settings & Build Selection Options */}
          <div
            className={`p-5 rounded-3xl border text-left space-y-4 ${
              isDark ? "bg-[#1c1c1e]/30 border-neutral-800" : "bg-neutral-50/50 border-neutral-200"
            }`}
          >
            <div className="flex items-center gap-2 text-neutral-400">
              <Settings size={16} style={{ color: "rgb(var(--accent-rgb))" }} />
              <span className="text-xs font-bold tracking-wide uppercase">Build Profile</span>
            </div>

            <div className="flex gap-2">
              <button
                id="profile-debug"
                onClick={() => setBuildVariant("debug")}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                  buildVariant === "debug"
                    ? "border-neutral-700 bg-neutral-800 text-white"
                    : "border-neutral-800/40 text-neutral-400"
                }`}
              >
                Debug APK
              </button>
              <button
                id="profile-release"
                onClick={() => setBuildVariant("release")}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                  buildVariant === "release"
                    ? "border-neutral-700 bg-neutral-800 text-white"
                    : "border-neutral-800/40 text-neutral-400"
                }`}
              >
                Release APK
              </button>
            </div>
          </div>

          {/* Action trigger button */}
          <button
            id="btn-trigger-compile"
            onClick={() => onStartBuild(buildVariant)}
            disabled={isBuilding}
            className="w-full py-4 rounded-2xl font-bold text-xs text-white transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
            style={{ backgroundColor: "rgb(var(--accent-rgb))" }}
          >
            <Play size={14} fill="currentColor" /> Start APK Compilation
          </button>
        </div>
      )}
    </div>
  );
};
export default AnalyzerView;
