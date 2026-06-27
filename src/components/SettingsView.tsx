import React from "react";
import { Palette, Languages, Sparkles, Trash2, Info, ShieldCheck, Bell, Smartphone } from "lucide-react";
import { useAppTheme } from "./ThemeContext.tsx";

interface SettingsViewProps {
  onClearCache: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ onClearCache }) => {
  const { settings, updateSetting, isDark } = useAppTheme();

  const handleClear = () => {
    if (confirm("Are you sure you want to delete build histories and reset application configurations?")) {
      onClearCache();
    }
  };

  const pastelThemes = [
    { name: "Pink", key: "pink", bg: "bg-rose-500" },
    { name: "Blue", key: "blue", bg: "bg-blue-500" },
    { name: "Purple", key: "purple", bg: "bg-violet-500" },
    { name: "Mint", key: "mint", bg: "bg-emerald-500" },
    { name: "Peach", key: "peach", bg: "bg-orange-500" },
    { name: "Lavender", key: "lavender", bg: "bg-purple-500" },
    { name: "Sky", key: "sky", bg: "bg-sky-500" },
    { name: "Coral", key: "coral", bg: "bg-red-500" },
    { name: "Green", key: "green", bg: "bg-green-500" },
  ] as const;

  return (
    <div id="settings-view-container" className="space-y-6 pb-24 animate-fade-in text-left">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold tracking-tight">System Settings</h2>
        <p className="text-xs text-neutral-400">Personalize themes, compilation preferences and metadata</p>
      </div>

      {/* Dark/Light Selectors */}
      <div
        className={`p-5 rounded-3xl border space-y-3.5 ${
          isDark ? "bg-[#1c1c1e]/40 border-neutral-800" : "bg-neutral-50/50 border-neutral-200"
        }`}
      >
        <div className="flex items-center gap-2 text-neutral-400">
          <Palette size={16} style={{ color: "rgb(var(--accent-rgb))" }} />
          <span className="text-xs font-bold tracking-wide uppercase">App Mode</span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {["dark", "light", "system"].map((mode) => (
            <button
              key={mode}
              id={`setting-theme-${mode}`}
              onClick={() => updateSetting("theme", mode as any)}
              className={`py-2 rounded-xl text-xs font-bold border transition-all capitalize ${
                settings.theme === mode
                  ? "border-neutral-700 bg-neutral-800 text-white"
                  : "border-neutral-800/40 text-neutral-400"
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Pastel Accent Themes Selection */}
      <div
        className={`p-5 rounded-3xl border space-y-4 ${
          isDark ? "bg-[#1c1c1e]/40 border-neutral-800" : "bg-neutral-50/50 border-neutral-200"
        }`}
      >
        <div className="flex items-center gap-2 text-neutral-400">
          <Palette size={16} style={{ color: "rgb(var(--accent-rgb))" }} />
          <span className="text-xs font-bold tracking-wide uppercase">Pastel Color Palette</span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {pastelThemes.map((theme) => (
            <button
              key={theme.key}
              id={`setting-pastel-${theme.key}`}
              onClick={() => updateSetting("pastelTheme", theme.key)}
              className={`p-2.5 rounded-xl border flex items-center gap-2 text-left text-xs font-semibold transition-all ${
                settings.pastelTheme === theme.key
                  ? "border-neutral-700 bg-neutral-800 text-white"
                  : "border-neutral-800/20 text-neutral-400 bg-neutral-900/10"
              }`}
            >
              <div className={`w-3.5 h-3.5 rounded-full ${theme.bg}`} />
              <span>{theme.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Compiler Toggles */}
      <div
        className={`p-5 rounded-3xl border space-y-4.5 ${
          isDark ? "bg-[#1c1c1e]/40 border-neutral-800" : "bg-neutral-50/50 border-neutral-200"
        }`}
      >
        <div className="flex items-center gap-2 text-neutral-400">
          <Sparkles size={16} style={{ color: "rgb(var(--accent-rgb))" }} />
          <span className="text-xs font-bold tracking-wide uppercase">Preferences</span>
        </div>

        <div className="space-y-4 text-xs">
          {/* Animations */}
          <div className="flex justify-between items-center">
            <div>
              <span className="font-bold text-neutral-200 block">Smooth Transitions</span>
              <span className="text-[10px] text-neutral-500">Enable physics layout animations</span>
            </div>
            <button
              id="setting-animations-toggle"
              onClick={() => updateSetting("animations", !settings.animations)}
              className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${
                settings.animations ? "bg-emerald-500" : "bg-neutral-800"
              }`}
            >
              <div
                className={`w-5 h-5 bg-white rounded-full shadow-md transition-transform transform ${
                  settings.animations ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          {/* Notifications */}
          <div className="flex justify-between items-center border-t border-neutral-800/10 pt-3.5">
            <div>
              <span className="font-bold text-neutral-200 block">Build Notifications</span>
              <span className="text-[10px] text-neutral-500">Alert on compilation finished</span>
            </div>
            <button
              id="setting-notifications-toggle"
              onClick={() => updateSetting("notifications", !settings.notifications)}
              className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${
                settings.notifications ? "bg-emerald-500" : "bg-neutral-800"
              }`}
            >
              <div
                className={`w-5 h-5 bg-white rounded-full shadow-md transition-transform transform ${
                  settings.notifications ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          {/* Language selection */}
          <div className="flex justify-between items-center border-t border-neutral-800/10 pt-3.5">
            <div>
              <span className="font-bold text-neutral-200 block">App Language</span>
              <span className="text-[10px] text-neutral-500">Select compiler UI localization</span>
            </div>
            <select
              id="setting-language-select"
              value={settings.language}
              onChange={(e) => updateSetting("language", e.target.value as any)}
              className={`text-xs p-1.5 rounded-lg border outline-none font-bold ${
                isDark ? "bg-[#1c1c1e] border-neutral-800 text-white" : "bg-white border-neutral-300 text-neutral-900"
              }`}
            >
              <option value="en">English (US)</option>
              <option value="es">Español (ES)</option>
              <option value="kr">한국어 (KR)</option>
              <option value="jp">日本語 (JP)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Metadata & Legal About Cards */}
      <div
        className={`p-5 rounded-3xl border space-y-4 ${
          isDark ? "bg-[#1c1c1e]/40 border-neutral-800" : "bg-neutral-50/50 border-neutral-200"
        }`}
      >
        <div className="flex items-center gap-2 text-neutral-400">
          <Info size={16} style={{ color: "rgb(var(--accent-rgb))" }} />
          <span className="text-xs font-bold tracking-wide uppercase">About KotlinAPK</span>
        </div>

        <div className="space-y-3.5 text-xs text-neutral-400 leading-relaxed">
          <div className="flex items-center justify-between font-mono text-[10px]">
            <span>Build Environment</span>
            <span className="text-emerald-500 font-bold">STABLE CONTAINER</span>
          </div>
          <div className="flex items-center justify-between font-mono text-[10px]">
            <span>API Integration</span>
            <span className="text-neutral-300">Gemini 3.5 Flash SDK</span>
          </div>
          <p>
            KotlinAPK provides an optimized isolated Docker-based environment simulation that handles Gradle daemon compiles, Android SDK packaging, and signature generation flawlessly.
          </p>
          <div className="flex gap-2 text-[10px] font-bold text-neutral-500">
            <span className="hover:text-neutral-400 cursor-pointer flex items-center gap-1">
              <ShieldCheck size={12} /> Privacy Policy
            </span>
            <span>•</span>
            <span className="hover:text-neutral-400 cursor-pointer flex items-center gap-1">
              <Smartphone size={12} /> Terms of Service
            </span>
          </div>
        </div>
      </div>

      {/* Clear Cache Card */}
      <div
        className={`p-5 rounded-3xl border flex items-center justify-between ${
          isDark ? "bg-rose-500/5 border-rose-500/10" : "bg-rose-50 border-rose-100"
        }`}
      >
        <div>
          <h4 className="font-bold text-xs text-rose-500">Clear Cache & Reset</h4>
          <p className="text-[10px] text-neutral-500 mt-0.5">Delete historical artifacts & configs</p>
        </div>
        <button
          id="btn-clear-cache"
          onClick={handleClear}
          className="p-3.5 rounded-2xl bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 transition-all"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
};
export default SettingsView;
