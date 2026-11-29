import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Cpu,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Sparkles,
  Layers,
  Database,
  Loader2,
  Clock,
  Zap,
  HelpCircle
} from 'lucide-react';
import { useDataset } from '../context/DatasetContext';
import { mlApi } from '../services/api';

export default function ModelSelection() {
  const navigate = useNavigate();
  const { datasetId, previewData, updateStepStatus } = useDataset();

  const [targetCol, setTargetCol] = useState('');
  const [problemInfo, setProblemInfo] = useState(null);
  const [modelCatalog, setModelCatalog] = useState([]);
  const [selectedModels, setSelectedModels] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (previewData?.columns) {
      // Pick first reasonable target
      const candidate = previewData.columns.find(c =>
        ['churn', 'churned', 'price', 'target', 'label', 'class', 'status', 'outcome'].includes(c.name.toLowerCase())
      );
      const defaultTarget = candidate ? candidate.name : (previewData.columns[previewData.columns.length - 1]?.name || '');
      setTargetCol(defaultTarget);
      identifyProblem(defaultTarget);
    }
  }, [previewData]);

  const identifyProblem = async (target) => {
    if (!datasetId) return;
    setLoading(true);
    try {
      const res = await mlApi.identifyProblem(datasetId, { target_variable: target || null });
      setProblemInfo(res.data);
      
      const catRes = await mlApi.catalog(datasetId, res.data.problem_type);
      setModelCatalog(catRes.data.catalog || []);
      
      // Auto select top 2 models
      if (catRes.data.catalog?.length > 0) {
        setSelectedModels([catRes.data.catalog[0].id, catRes.data.catalog[1]?.id].filter(Boolean));
      }
      updateStepStatus('model_selection', 'completed');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleModelSelection = (id) => {
    if (selectedModels.includes(id)) {
      if (selectedModels.length > 1) {
        setSelectedModels(selectedModels.filter(m => m !== id));
      }
    } else {
      setSelectedModels([...selectedModels, id]);
    }
  };

  const handleProceedToTraining = () => {
    // Pass selection via localStorage or context
    localStorage.setItem('insightlab_selected_models', JSON.stringify(selectedModels));
    localStorage.setItem('insightlab_target_variable', targetCol);
    navigate('/training');
  };

  if (!datasetId) {
    return (
      <div className="text-center py-20 max-w-md mx-auto space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 mx-auto flex items-center justify-center">
          <Database className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">No Dataset Selected</h3>
        <p className="text-xs text-slate-400">Please upload a dataset on the Data Insertion page to configure model selection.</p>
      </div>
    );
  }

  const columns = previewData?.columns || [];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <span>Machine Learning Model Selection</span>
            <span className="text-xs font-mono font-medium px-2 py-0.5 rounded bg-brand-50 dark:bg-brand-950 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800">
              Algorithm Recommendation
            </span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Automatic problem classification, algorithm strengths and computational complexities, and multi-model benchmarking.
          </p>
        </div>

        <button
          onClick={handleProceedToTraining}
          disabled={selectedModels.length === 0}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white text-xs font-bold shadow-md shadow-brand-500/20 transition self-start sm:self-auto"
        >
          <span>Train Selected Models ({selectedModels.length})</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Target Variable & Problem Detection Banner */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1 max-w-sm">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Select Target Prediction Variable:
            </label>
            <select
              value={targetCol}
              onChange={(e) => {
                setTargetCol(e.target.value);
                identifyProblem(e.target.value);
              }}
              className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500 font-mono"
            >
              <option value="">None (Unsupervised Clustering)</option>
              {columns.map(c => (
                <option key={c.name} value={c.name}>{c.name} ({c.dtype})</option>
              ))}
            </select>
          </div>

          {problemInfo && (
            <div className="flex-1 p-4 rounded-2xl bg-brand-50/60 dark:bg-brand-950/40 border border-brand-200/80 dark:border-brand-900 flex items-start gap-3">
              <Zap className="w-5 h-5 text-brand-600 flex-shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-extrabold text-brand-900 dark:text-brand-200 block">
                  Identified Task: {problemInfo.problem_type}
                </span>
                <p className="text-[11px] text-brand-700/80 dark:text-brand-300/80 mt-0.5 leading-relaxed">
                  {problemInfo.reason}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recommended Models Catalog */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Available Candidate Algorithms ({modelCatalog.length})
          </h3>
          <span className="text-xs text-slate-400">
            {selectedModels.length} models checked for multi-algorithm benchmarking
          </span>
        </div>

        {loading ? (
          <div className="py-20 text-center text-xs text-slate-400 flex flex-col items-center gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-brand-600" />
            <span>Analyzing problem space & fetching candidate algorithms...</span>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {modelCatalog.map((model) => {
              const isSelected = selectedModels.includes(model.id);
              return (
                <div
                  key={model.id}
                  onClick={() => toggleModelSelection(model.id)}
                  className={`p-5 rounded-3xl border transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'bg-brand-50/60 dark:bg-brand-950/30 border-brand-500 shadow-md ring-1 ring-brand-500'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">{model.name}</h4>
                        <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {model.type}
                        </span>
                      </div>
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center border transition ${
                        isSelected ? 'bg-brand-600 border-brand-600 text-white' : 'border-slate-300 dark:border-slate-700'
                      }`}>
                        {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {model.description}
                    </p>

                    <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px]">
                      <div>
                        <b className="text-emerald-700 dark:text-emerald-400 block">Advantages:</b>
                        <ul className="text-slate-500 dark:text-slate-400 list-disc list-inside space-y-0.5">
                          {model.advantages?.slice(0, 2).map((adv, i) => (
                            <li key={i}>{adv}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <b className="text-rose-700 dark:text-rose-400 block">Limitations:</b>
                        <ul className="text-slate-500 dark:text-slate-400 list-disc list-inside space-y-0.5">
                          {model.limitations?.slice(0, 1).map((lim, i) => (
                            <li key={i}>{lim}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[10px] font-mono text-slate-400">
                    <span>Complexity: {model.complexity}</span>
                    <span className="font-semibold text-brand-600 dark:text-brand-400">{model.suitable_for?.split('(')[0]}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
