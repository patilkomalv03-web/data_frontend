import React, { createContext, useContext, useState, useEffect } from 'react';
import { datasetApi } from '../services/api';

const DatasetContext = createContext(null);

export const DatasetProvider = ({ children }) => {
  const [datasetId, setDatasetId] = useState(null);
  const [datasetList, setDatasetList] = useState([]);
  const [activeDataset, setActiveDataset] = useState(null);
  const [previewData, setPreviewData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Theme state
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('insightlab_theme') === 'dark';
  });

  // Chat assistant state
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    {
      role: 'assistant',
      content: 'Hello! I am **InsightLab AI**, your data science companion. Upload a dataset or load a sample dataset to begin analyzing data, testing hypotheses, and training machine learning models.'
    }
  ]);

  // Workflow progress tracker
  const [workflowStatus, setWorkflowStatus] = useState({
    upload: 'pending',
    preview: 'pending',
    understanding: 'pending',
    eda: 'pending',
    cleaning: 'pending',
    preprocessing: 'pending',
    feature_engineering: 'pending',
    hypothesis: 'pending',
    model_selection: 'pending',
    training: 'pending',
    evaluation: 'pending',
    ai_insights: 'pending',
    reports: 'pending',
  });

  // Sync theme
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('insightlab_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('insightlab_theme', 'light');
    }
  }, [darkMode]);

  // Fetch datasets list on mount
  useEffect(() => {
    refreshDatasetList();
  }, []);

  const refreshDatasetList = async () => {
    try {
      const res = await datasetApi.list();
      setDatasetList(res.data.datasets || []);
    } catch (err) {
      console.error('Failed to list datasets:', err);
    }
  };

  const selectDataset = async (id) => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      setDatasetId(id);
      const [metaRes, prevRes] = await Promise.all([
        datasetApi.get(id),
        datasetApi.preview(id, { page: 1, page_size: 50 })
      ]);
      setActiveDataset(metaRes.data);
      setPreviewData(prevRes.data);
      
      // Update workflow progression
      setWorkflowStatus(prev => ({
        ...prev,
        upload: 'completed',
        preview: 'completed'
      }));
    } catch (err) {
      setError(err.response?.data?.detail || err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateStepStatus = (stepKey, status) => {
    setWorkflowStatus(prev => ({
      ...prev,
      [stepKey]: status
    }));
  };

  const loadSampleDataset = async (sampleType = 'churn') => {
    setLoading(true);
    setError(null);
    try {
      let csvContent = "";
      let filename = "";
      
      if (sampleType === 'churn') {
        filename = "customer_churn_analytics.csv";
        csvContent = `CustomerID,Gender,Age,Tenure,MonthlyCharges,TotalCharges,ContractType,SupportCalls,PaymentMethod,Churned
1001,Female,42,12,65.5,786.0,Month-to-Month,3,Electronic Check,Yes
1002,Male,34,36,45.2,1627.2,Two-Year,1,Bank Transfer,No
1003,Female,58,4,89.9,359.6,Month-to-Month,5,Electronic Check,Yes
1004,Male,29,24,29.9,717.6,One-Year,0,Credit Card,No
1005,Female,63,48,105.4,5059.2,Two-Year,2,Bank Transfer,No
1006,Male,38,8,75.0,600.0,Month-to-Month,4,Electronic Check,Yes
1007,Male,51,18,55.1,991.8,Month-to-Month,2,Mailed Check,No
1008,Female,24,2,70.3,140.6,Month-to-Month,3,Credit Card,Yes
1009,Male,47,60,84.5,5070.0,Two-Year,1,Bank Transfer,No
1010,Female,33,15,40.0,600.0,One-Year,1,Credit Card,No
1011,Male,67,1,90.2,90.2,Month-to-Month,6,Electronic Check,Yes
1012,Female,45,30,62.8,1884.0,One-Year,2,Bank Transfer,No
1013,Male,31,40,35.0,1400.0,Two-Year,0,Credit Card,No
1014,Female,54,6,95.5,573.0,Month-to-Month,4,Electronic Check,Yes
1015,Male,28,14,50.2,702.8,Month-to-Month,2,Electronic Check,No
1016,Female,41,50,110.0,5500.0,Two-Year,1,Credit Card,No
1017,Male,36,3,60.0,180.0,Month-to-Month,3,Mailed Check,Yes
1018,Female,60,22,48.5,1067.0,One-Year,1,Bank Transfer,No
1019,Male,23,5,78.9,394.5,Month-to-Month,4,Electronic Check,Yes
1020,Female,49,38,72.4,2751.2,One-Year,0,Credit Card,No`;
      } else {
        filename = "housing_market_prices.csv";
        csvContent = `PropertyID,SquareFeet,Bedrooms,Bathrooms,Neighborhood,YearBuilt,HasGarage,DistanceToCenter,PriceUSD
H101,1500,3,2,Downtown,2010,Yes,2.5,450000
H102,2200,4,3,Suburban,2018,Yes,8.1,520000
H103,950,2,1,Urban,1995,No,1.2,310000
H104,2800,5,4,Suburban,2021,Yes,10.4,680000
H105,1200,2,1,Downtown,2005,No,3.0,380000
H106,1800,3,2,Suburban,2012,Yes,6.5,460000
H107,3100,5,4,Suburban,2019,Yes,12.0,750000
H108,850,1,1,Urban,1980,No,0.8,275000
H109,1650,3,2,Downtown,2015,Yes,4.2,495000
H110,2400,4,3,Suburban,2017,Yes,9.0,580000
H111,1100,2,1,Urban,2000,No,2.1,340000
H112,1950,4,2,Downtown,2014,Yes,3.5,530000
H113,2600,4,3,Suburban,2016,Yes,7.8,610000
H114,1400,3,2,Urban,2008,Yes,4.5,410000
H115,3500,6,5,Suburban,2022,Yes,14.0,890000`;
      }

      const blob = new Blob([csvContent], { type: 'text/csv' });
      const file = new File([blob], filename, { type: 'text/csv' });
      const formData = new FormData();
      formData.append('file', file);

      const res = await datasetApi.upload(formData);
      await refreshDatasetList();
      await selectDataset(res.data.dataset_id);
      return res.data.dataset_id;
    } catch (err) {
      setError(err.response?.data?.detail || err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return (
    <DatasetContext.Provider
      value={{
        datasetId,
        datasetList,
        activeDataset,
        previewData,
        loading,
        error,
        darkMode,
        setDarkMode,
        chatOpen,
        setChatOpen,
        chatMessages,
        setChatMessages,
        workflowStatus,
        updateStepStatus,
        selectDataset,
        refreshDatasetList,
        loadSampleDataset,
        setPreviewData
      }}
    >
      {children}
    </DatasetContext.Provider>
  );
};

export const useDataset = () => {
  const context = useContext(DatasetContext);
  if (!context) {
    throw new Error('useDataset must be used within a DatasetProvider');
  }
  return context;
};
