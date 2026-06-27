import React, { useState } from "react";
import { Search, Star, Trash2, Edit3, Download, ArrowUpDown, HelpCircle, Check, X } from "lucide-react";
import { useAppTheme } from "./ThemeContext.tsx";
import { BuildHistoryItem } from "../types.ts";

interface HistoryViewProps {
  builds: BuildHistoryItem[];
  onSelectBuild: (build: BuildHistoryItem) => void;
  onDeleteBuild: (id: string) => void;
  onRenameBuild: (id: string, newName: string) => void;
  onToggleFavorite: (id: string) => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  builds,
  onSelectBuild,
  onDeleteBuild,
  onRenameBuild,
  onToggleFavorite,
}) => {
  const { isDark } = useAppTheme();
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"date" | "name" | "size">("date");
  const [filterFavorites, setFilterFavorites] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  const handleStartRename = (e: React.MouseEvent, build: BuildHistoryItem) => {
    e.stopPropagation();
    setEditingId(build.id);
    setEditName(build.name);
  };

  const handleSaveRename = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (editName.trim()) {
      onRenameBuild(id, editName.trim());
    }
    setEditingId(null);
  };

  const handleCancelRename = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(null);
  };

  // Perform search, filter, and sorting
  const processedBuilds = builds
    .filter((b) => {
      const matchesSearch =
        b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.packageName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFavorite = filterFavorites ? b.favorite : true;
      return matchesSearch && matchesFavorite;
    })
    .sort((a, b) => {
      if (sortBy === "name") {
        return a.name.localeCompare(b.name);
      }
      if (sortBy === "size") {
        const sizeA = parseFloat(a.size);
        const sizeB = parseFloat(b.size);
        return sizeB - sizeA;
      }
      return b.timestamp - a.timestamp; // Date desc
    });

  return (
    <div id="history-view-container" className="space-y-6 pb-24 animate-fade-in text-left">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold tracking-tight">APK Manager</h2>
        <p className="text-xs text-neutral-400 font-sans">Manage, share, and test previously compiled builds</p>
      </div>

      {/* Filter Options */}
      <div id="filter-controls-card" className="space-y-3">
        {/* Search */}
        <div className="relative">
          <Search size={15} className="absolute left-3.5 top-3 text-neutral-500" />
          <input
            id="search-builds-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search package or application..."
            className={`w-full text-xs pl-10 pr-4 h-11 rounded-xl outline-none border transition-all duration-300 ${
              isDark
                ? "bg-[#1c1c1e] border-neutral-800 focus:border-neutral-700 text-white"
                : "bg-neutral-50 border-neutral-200 focus:border-neutral-300 text-neutral-900"
            }`}
          />
        </div>

        {/* Quick buttons */}
        <div className="flex gap-2 text-[11px] font-semibold">
          <button
            id="btn-filter-favorites"
            onClick={() => setFilterFavorites(!filterFavorites)}
            className={`px-3 py-1.5 rounded-lg border transition-all flex items-center gap-1.5 ${
              filterFavorites
                ? "border-amber-500/30 bg-amber-500/10 text-amber-500"
                : isDark
                ? "border-neutral-800 text-neutral-400 bg-neutral-900/40"
                : "border-neutral-200 text-neutral-600 bg-white"
            }`}
          >
            <Star size={12} fill={filterFavorites ? "currentColor" : "none"} /> Favorites Only
          </button>

          <button
            id="btn-sort-toggle"
            onClick={() => {
              const order: ("date" | "name" | "size")[] = ["date", "name", "size"];
              const currentIdx = order.indexOf(sortBy);
              setSortBy(order[(currentIdx + 1) % order.length]);
            }}
            className={`px-3 py-1.5 rounded-lg border transition-all flex items-center gap-1.5 ${
              isDark ? "border-neutral-800 text-neutral-400 bg-neutral-900/40" : "border-neutral-200 text-neutral-600 bg-white"
            }`}
          >
            <ArrowUpDown size={12} /> Sort: <span className="uppercase text-neutral-300 font-mono">{sortBy}</span>
          </button>
        </div>
      </div>

      {/* Builds List */}
      <div id="history-items-list" className="space-y-3">
        {processedBuilds.length === 0 ? (
          <div className="p-10 rounded-3xl border border-dashed border-neutral-800 text-center text-neutral-500">
            <HelpCircle size={24} className="mx-auto mb-2 opacity-55" />
            <p className="text-xs">No compiled APK builds match your filters.</p>
          </div>
        ) : (
          processedBuilds.map((build) => (
            <div
              key={build.id}
              id={`history-build-${build.id}`}
              className={`p-4 rounded-3xl border flex flex-col gap-3 transition-all duration-300 cursor-pointer ${
                isDark ? "bg-[#1c1c1e]/60 border-neutral-800 hover:bg-[#1c1c1e]" : "bg-neutral-50 border-neutral-200 hover:bg-neutral-100/50"
              }`}
              onClick={() => onSelectBuild(build)}
            >
              {/* Row 1: Status & Title & Star */}
              <div className="flex justify-between items-start gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-2.5 h-2.5 rounded-full ${
                      build.status === "success" ? "bg-emerald-500" : "bg-rose-500"
                    }`}
                  />
                  {editingId === build.id ? (
                    <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className={`text-xs px-2 py-0.5 rounded border outline-none font-sans font-bold ${
                          isDark ? "bg-[#121214] border-neutral-800 text-white" : "bg-white border-neutral-300 text-neutral-900"
                        }`}
                      />
                      <button
                        onClick={(e) => handleSaveRename(e, build.id)}
                        className="p-1 rounded bg-emerald-500/10 text-emerald-500"
                      >
                        <Check size={12} />
                      </button>
                      <button onClick={handleCancelRename} className="p-1 rounded bg-rose-500/10 text-rose-500">
                        <X size={12} />
                      </button>
                    </div>
                  ) : (
                    <div className="min-w-0">
                      <h4 className="font-bold text-xs text-neutral-200 truncate max-w-[160px]">{build.name}</h4>
                      <p className="text-[9px] text-neutral-500 font-mono truncate max-w-[160px]">{build.packageName}</p>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                  <button
                    id={`btn-favorite-${build.id}`}
                    onClick={() => onToggleFavorite(build.id)}
                    className={`p-1.5 rounded-lg transition-colors ${
                      build.favorite ? "text-amber-500" : "text-neutral-500 hover:text-amber-400"
                    }`}
                  >
                    <Star size={14} fill={build.favorite ? "currentColor" : "none"} />
                  </button>
                  <button
                    id={`btn-rename-${build.id}`}
                    onClick={(e) => handleStartRename(e, build)}
                    className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-300"
                  >
                    <Edit3 size={14} />
                  </button>
                </div>
              </div>

              {/* Row 2: Stats Grid */}
              <div className="grid grid-cols-3 gap-1 text-[10px] font-mono text-neutral-400 border-t border-b border-neutral-800/20 py-2.5">
                <div>
                  <span className="text-neutral-500 block text-[8px] uppercase tracking-wider font-sans">Version</span>
                  {build.version}
                </div>
                <div>
                  <span className="text-neutral-500 block text-[8px] uppercase tracking-wider font-sans">Size</span>
                  {build.size}
                </div>
                <div>
                  <span className="text-neutral-500 block text-[8px] uppercase tracking-wider font-sans">Time</span>
                  {build.buildTime}
                </div>
              </div>

              {/* Row 3: Action Buttons */}
              <div className="flex justify-between items-center" onClick={(e) => e.stopPropagation()}>
                <span className="text-[9px] font-mono text-neutral-500">
                  {new Date(build.timestamp).toLocaleDateString([], {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>

                <div className="flex gap-2">
                  {build.status === "success" && (
                    <a
                      id={`btn-download-apk-${build.id}`}
                      href={`/api/apk/${build.id}`}
                      className="p-2 rounded-xl bg-[rgba(var(--accent-rgb),0.1)] text-[rgb(var(--accent-rgb))] hover:bg-[rgba(var(--accent-rgb),0.25)] flex items-center justify-center transition-colors"
                    >
                      <Download size={13} />
                    </a>
                  )}
                  <button
                    id={`btn-delete-${build.id}`}
                    onClick={() => onDeleteBuild(build.id)}
                    className="p-2 rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 flex items-center justify-center transition-colors"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
export default HistoryView;
