import React from 'react';
import {
  Sun,
  Moon,
  Bot,
  Database,
  ChevronDown,
  Layers,
  Sparkles,
  User
} from 'lucide-react';
import { useDataset } from '../../context/DatasetContext';

export default function TopNav() {
  const {
    datasetId,
    datasetList,
    activeDataset,
    selectDataset,
    darkMode,
    setDarkMode,
    chatOpen,
    setChatOpen,
    workflowStatus
  } = useDataset();

  // Calculate completed steps
  const totalSteps = Object.keys(workflowStatus).length;
  const completedSteps = Object.values(workflowStatus).filter(s => s === 'completed').length;
  const progressPct = Math.round((completedSteps / totalSteps) * 100);

  return (
    <header className="h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-6 flex items-center justify-between sticky top-0 z-20">
      {/* Left: Active Dataset Selector & Info */}
      <div className="flex items-center gap-4">
        {datasetList.length > 0 ? (
          <div className="relative group">
            <select
              value={datasetId || ''}
              onChange={(e) => selectDataset(e.target.value)}
              className="appearance-none bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700/80 text-slate-800 dark:text-slate-200 text-xs font-semibold py-2 pl-3 pr-8 rounded-lg cursor-pointer transition border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {datasetList.map((d) => (
                <option key={d.dataset_id} value={d.dataset_id}>
                  {d.name} ({d.file_type})
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
            <Database className="w-4 h-4 text-slate-400" />
            <span>No dataset loaded</span>
          </div>
        )}

        {/* Dataset Status Badges */}
        {activeDataset && (
          <div className="hidden sm:flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              {activeDataset.dimensions?.rows?.toLocaleString()} rows × {activeDataset.dimensions?.columns} cols
            </span>
            <span className="px-2 py-0.5 rounded text-[11px] font-mono font-semibold bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800">
              {activeDataset.current_version}
            </span>
          </div>
        )}
      </div>

      {/* Center: Workflow Progress */}
      {datasetId && (
        <div className="hidden md:flex items-center gap-3">
          <div className="text-right">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Workflow Progress</div>
            <div className="text-xs font-bold text-slate-700 dark:text-slate-200">{completedSteps} of {totalSteps} modules complete</div>
          </div>
          <div className="w-32 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden border border-slate-200 dark:border-slate-700">
            <div
              className="h-full bg-gradient-to-r from-brand-500 to-emerald-500 transition-all duration-500 rounded-full"
              style={{ width: `${progressPct}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Right Controls */}
      <div className="flex items-center gap-2.5">
        {/* Ask AI Assistant Button */}
        <button
          onClick={() => setChatOpen(!chatOpen)}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-sm ${
            chatOpen
              ? 'bg-brand-600 text-white shadow-brand-500/20'
              : 'bg-gradient-to-r from-brand-50 to-indigo-50 dark:from-slate-800 dark:to-slate-800 text-brand-700 dark:text-brand-300 hover:bg-brand-100 dark:hover:bg-slate-700 border border-brand-200 dark:border-slate-700'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-brand-500 animate-pulse" />
          <span>Ask InsightLab AI</span>
        </button>

        {/* Theme Toggle */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          title="Toggle Theme"
        >
          {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Profile Avatar Placeholder */}
        <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 border border-slate-300 dark:border-slate-600">
          <User className="w-4 h-4" />
        </div>
      </div>
    </header>
  );
}
