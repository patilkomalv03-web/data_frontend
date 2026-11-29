import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { DatasetProvider } from './context/DatasetContext';

import Sidebar from './components/layout/Sidebar';
import TopNav from './components/layout/TopNav';
import ChatDrawer from './components/layout/ChatDrawer';

import DataInsertion from './pages/DataInsertion';
import DataPreview from './pages/DataPreview';
import DataUnderstanding from './pages/DataUnderstanding';
import EDA from './pages/EDA';
import DataCleaning from './pages/DataCleaning';
import Preprocessing from './pages/Preprocessing';
import FeatureEngineering from './pages/FeatureEngineering';
import HypothesisTesting from './pages/HypothesisTesting';
import ModelSelection from './pages/ModelSelection';
import ModelTraining from './pages/ModelTraining';
import ModelEvaluation from './pages/ModelEvaluation';
import AIInsights from './pages/AIInsights';
import Reports from './pages/Reports';
import Settings from './pages/Settings';

export default function App() {
  return (
    <DatasetProvider>
      <Router>
        <div className="flex h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden font-sans">
          {/* 14-Item Left Navigation Pipeline */}
          <Sidebar />

          {/* Main Content Area */}
          <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
            {/* Top Navigation */}
            <TopNav />

            {/* Scrollable Page Canvas */}
            <main className="flex-1 overflow-y-auto p-6 md:p-8">
              <Routes>
                {/* FIRST PAGE MUST BE DATA INSERTION / DATASET UPLOAD */}
                <Route path="/" element={<DataInsertion />} />
                <Route path="/preview" element={<DataPreview />} />
                <Route path="/understanding" element={<DataUnderstanding />} />
                <Route path="/eda" element={<EDA />} />
                <Route path="/cleaning" element={<DataCleaning />} />
                <Route path="/preprocessing" element={<Preprocessing />} />
                <Route path="/features" element={<FeatureEngineering />} />
                <Route path="/hypotheses" element={<HypothesisTesting />} />
                <Route path="/models" element={<ModelSelection />} />
                <Route path="/training" element={<ModelTraining />} />
                <Route path="/evaluation" element={<ModelEvaluation />} />
                <Route path="/ai-insights" element={<AIInsights />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
          </div>

          {/* Persistent "Ask InsightLab AI" Chat Assistant */}
          <ChatDrawer />
        </div>
      </Router>
    </DatasetProvider>
  );
}
