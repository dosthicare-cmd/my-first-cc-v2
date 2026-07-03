import React, { useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AppProvider, useApp } from './store/AppContext';
import './index.css';

function DarkInit({ children }) {
  const { darkMode } = useApp();
  useEffect(() => { document.documentElement.classList.toggle('dark', darkMode); }, [darkMode]);
  return children;
}

function Boot() {
  return (
    <AppProvider>
      <DarkInit><App /></DarkInit>
    </AppProvider>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter><Boot /></BrowserRouter>
  </React.StrictMode>
);
