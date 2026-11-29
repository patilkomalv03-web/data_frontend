import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  UploadCloud,
  Table,
  FileSearch,
  BarChart2,
  Brush,
  Sliders,
  Sparkles,
  GitPullRequest,
  Cpu,
  PlayCircle,
  Award,
  Bot,
  FileText,
  Settings,
  CheckCircle2,
  Clock,
  CircleDot
} from 'lucide-react';
import { useDataset } from '../../context/DatasetContext';

const navigationItems = [
  { name: 'Data Insertion', path: '/', icon: UploadCloud, key: 'upload' },
  { name: 'Data Preview', path: '/preview', icon: Table, key: 'preview' },
  { name: 'Data Understanding', path: '/understanding', icon: FileSearch, key: 'understanding' },
  { name: 'Exploratory EDA', path: '/eda', icon: BarChart2, key: 'eda' },
  { name: 'Data Cleaning', path: '/cleaning', icon: Brush, key: 'cleaning' },
  { name: 'Data Preprocessing', path: '/preprocessing', icon: Sliders, key: 'preprocessing' },
  { name: 'Feature Engineering', path: '/features', icon: Sparkles, key: 'feature_engineering' },
  { name: 'Hypothesis Testing', path: '/hypotheses', icon: GitPullRequest, key: 'hypothesis' },
  { name: 'Model Selection', path: '/models', icon: Cpu, key: 'model_selection' },
  { name: 'Model Training', path: '/training', icon: PlayCircle, key: 'training' },
  { name: 'Model Evaluation', path: '/evaluation', icon: Award, key: 'evaluation' },
  { name: 'AI Insights', path: '/ai-insights', icon: Bot, key: 'ai_insights' },
  { name: 'Reports & Export', path: '/reports', icon: FileText, key: 'reports' },
  { name: 'Settings', path: '/settings', icon: Settings, key: null },
];

export default function Sidebar() {
  const { workflowStatus, datasetId } = useDataset();

  return (
    <aside className="w-64 flex-shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col h-screen sticky top-0 z-30 select-none">
      {/* Brand Header */}
      <div className="h-16 flex items-center px-6 border-b border-slate-200 dark:border-slate-800 gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-brand-500/20">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <span className="font-bold text-base tracking-tight text-slate-900 dark:text-white">InsightLab</span>
          <span className="text-brand-500 text-xs font-semibold ml-1.5 px-1.5 py-0.5 bg-brand-50 dark:bg-brand-950/60 rounded border border-brand-200 dark:border-brand-800">AI</span>
        </div>
      </div>

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        <div className="px-3 mb-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
          Workflow Pipeline
        </div>
        {navigationItems.map((item, idx) => {
          const Icon = item.icon;
          const status = item.key ? workflowStatus[item.key] : null;
          const isPending = !datasetId && item.path !== '/' && item.path !== '/settings';

          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `group flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/50 dark:text-brand-300 shadow-sm'
                    : isPending
                    ? 'text-slate-400 dark:text-slate-600 hover:text-slate-500 cursor-not-allowed opacity-60'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`
              }
            >
              <div className="flex items-center gap-3 min-w-0">
                <Icon className="w-4 h-4 flex-shrink-0 text-slate-500 group-hover:text-brand-600 dark:text-slate-400 dark:group-hover:text-brand-400" />
                <span className="truncate">{item.name}</span>
              </div>

              {/* Status Indicator Badge */}
              {status === 'completed' && (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
              )}
              {status === 'in_progress' && (
                <CircleDot className="w-3.5 h-3.5 text-blue-500 animate-pulse flex-shrink-0" />
              )}
              {status === 'pending' && (
                <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
              )}
            </NavLink>
          );
        })}
      </div>

      {/* Footer Info */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-400 dark:text-slate-500 flex items-center justify-between">
        <span>Workspace v1.0</span>
        <span className="flex items-center gap-1.5 text-emerald-500">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
          Ready
        </span>
      </div>
    </aside>
  );
}
