import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PlayCircle,
  Cpu,
  Layers,
  ArrowRight,
  Database,
  CheckCircle2,
  Clock,
  Sparkles,
  Sliders,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { useDataset } from '../context/DatasetContext';
import { mlApi } from '../services/api';

export default function ModelTraining() {
  const navigate = useNavigate();
  const { datasetId, updateStepStatus } = useDataset();

  const [selectedModels, setSelectedModels] = useState([]);
  const [targetVar, setTargetVar] = useState('');
  const [cvFolds, setCvFolds] = useState(5);
  const [tuneHyperparams, setTuneHyperparams] = useState(false);
  const [training, setTraining] = useState(false);
  const [trainingResults, setTrainingResults] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem('insightlab_selected_models');
    if (saved) {
      try {
        setSelectedModels(JSON.parse(saved));
      } catch (e) {}
    }
    const savedTarget = localStorage.getItem('insightlab_target_variable');
    if (savedTarget) {
      setTargetVar(savedTarget);
    }
  }, []);

  const handleStartTraining = async () => {
    if (!datasetId || selectedModels.length === 0) return;
    setTraining(true);
    setErrorMsg(null);
    setTrainingResults(null);

    try {
      const payload = {
        target_variable: targetVar || null,
        models: selectedModels,
        cv_folds: parseInt(cvFolds),
        tune_hyperparams: tuneHyperparams
      };

      const res = await mlApi.train(datasetId, payload);
      setTrainingResults(res.data.trained_models || []);
      updateStepStatus('training', 'completed');
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || err.message);
    } finally {
      setTraining(false);
    }
  };

  if (!datasetId) {
    return (
      <div className="text-center py-20 max-w-md mx-auto space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 mx-auto flex items-center justify-center">
          <Database className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">No Dataset Selected</h3>
        <p className="text-xs text-slate-400">Please upload a dataset on the Data Insertion page to train predictive models.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <span>Machine Learning Training Workspace</span>
            <span className="text-xs font-mono font-medium px-2 py-0.5 rounded bg-brand-50 dark:bg-brand-950 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800">
              Cross-Validation Engine
            </span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Fit multiple candidate estimators, compute cross-validation stability, tune hyperparameter grids, and evaluate execution runtime.
          </p>
        </div>

        {trainingResults && (
          <button
            onClick={() => navigate('/evaluation')}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md shadow-brand-500/20 transition self-start sm:self-auto"
          >
            <span>Inspect Evaluation Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300 text-xs flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Training Configuration Form */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sliders className="w-4 h-4 text-brand-500" />
            <span>Training Configuration Parameters</span>
          </h3>
          <span className="text-xs font-mono text-slate-400">
            Target: <b>{targetVar || 'None (Clustering)'}</b>
          </span>
        </div>

        <div className="grid sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Cross-Validation Folds:
            </label>
            <select
              value={cvFolds}
              onChange={(e) => setCvFolds(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 font-mono"
            >
              <option value={3}>3-Fold Cross-Validation (Faster)</option>
              <option value={5}>5-Fold Cross-Validation (Recommended)</option>
              <option value={10}>10-Fold Cross-Validation (Thorough)</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Hyperparameter Tuning:
            </label>
            <select
              value={tuneHyperparams ? 'yes' : 'no'}
              onChange={(e) => setTuneHyperparams(e.target.value === 'yes')}
              className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700"
            >
              <option value="no">Standard Defaults (Fast)</option>
              <option value="yes">GridSearchCV Parameter Search (Optimized)</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Algorithms Selected ({selectedModels.length}):
            </label>
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-[11px] font-mono text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 truncate">
              {selectedModels.join(', ') || 'No models chosen'}
            </div>
          </div>
        </div>

        <button
          onClick={handleStartTraining}
          disabled={training || selectedModels.length === 0}
          className="w-full py-3.5 px-6 rounded-2xl bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white text-xs font-extrabold shadow-lg shadow-brand-500/25 transition flex items-center justify-center gap-2"
        >
          {training ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Training {selectedModels.length} models across {cvFolds} cross-validation folds in Python...</span>
            </>
          ) : (
            <>
              <PlayCircle className="w-4 h-4" />
              <span>Launch Model Training Pipeline</span>
            </>
          )}
        </button>
      </div>

      {/* Live Training Results Display */}
      {trainingResults && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Trained Estimator Artifacts</span>
            </h3>
            <span className="text-xs text-slate-400">All models successfully fitted & validated</span>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {trainingResults.map((m) => (
              <div
                key={m.model_id}
                className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800 space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">{m.model_name}</h4>
                    <span className="text-[10px] font-mono text-slate-400 font-semibold">{m.task_type}</span>
                  </div>
                  <span className="flex items-center gap-1 text-[11px] font-mono text-slate-500">
                    <Clock className="w-3 h-3 text-slate-400" />
                    {m.training_time_seconds}s
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1 font-mono text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Validation Score:</span>
                    <b className="text-brand-600 dark:text-brand-400">{m.validation_score}</b>
                  </div>
                  {m.cv_scores?.length > 0 && (
                    <div className="flex justify-between text-[11px] text-slate-400">
                      <span>CV Folds:</span>
                      <span>[{m.cv_scores.join(', ')}]</span>
                    </div>
                  )}
                </div>

                {m.best_params && Object.keys(m.best_params).length > 0 && (
                  <div className="text-[11px] font-mono text-slate-400">
                    <span>Best Tuned Params: </span>
                    <span className="text-slate-600 dark:text-slate-300">{JSON.stringify(m.best_params)}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
