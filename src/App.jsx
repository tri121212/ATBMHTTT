import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import { initializeStorage } from './utils/storage';
import MainLayout from './components/MainLayout';

// Pages
import Dashboard from './pages/Dashboard';
import QuestionBank from './pages/QuestionBank';
import Practice from './pages/Practice';
import MockExam from './pages/MockExam';
import Bookmarks from './pages/Bookmarks';
import History from './pages/History';

// Ant Design Custom Global Theme
const customTheme = {
  token: {
    colorPrimary: '#6366f1', // Indigo
    colorSuccess: '#10b981', // Emerald Green
    colorWarning: '#f59e0b', // Amber Warning
    colorError: '#ef4444',   // Rose Red
    colorInfo: '#3b82f6',    // Dodgerr Blue
    borderRadius: 10,
    fontFamily: "'Plus Jakarta Sans', 'Inter', -apple-system, sans-serif",
  },
  components: {
    Layout: {
      bodyBg: '#f8fafc',
      headerBg: 'rgba(255, 255, 255, 0.8)',
    },
    Card: {
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.02)',
      borderRadiusLG: 16,
    },
    Button: {
      controlHeightLG: 44,
      borderRadius: 8,
    },
    Select: {
      controlHeight: 38,
      borderRadius: 8,
    },
    Input: {
      controlHeight: 38,
      borderRadius: 8,
    }
  }
};

const App = () => {
  // Trigger database pre-load on mount
  useEffect(() => {
    initializeStorage();
  }, []);

  return (
    <ConfigProvider theme={customTheme}>
      <Router>
        <MainLayout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/questions" element={<QuestionBank />} />
            <Route path="/practice" element={<Practice />} />
            <Route path="/mock" element={<MockExam />} />
            <Route path="/bookmarks" element={<Bookmarks />} />
            <Route path="/history" element={<History />} />
          </Routes>
        </MainLayout>
      </Router>
    </ConfigProvider>
  );
};

export default App;
