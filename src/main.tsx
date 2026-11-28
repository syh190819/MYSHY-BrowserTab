import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ToastProvider } from './components/Toast';
import { seedIfNeeded } from './db/seed';
import { loadSettings } from './db/settings';
import { applyTheme } from './theme';
import './index.css';

// 首屏先落主题，避免浅色/深色闪烁
void loadSettings().then(applyTheme);

seedIfNeeded()
  .catch(() => undefined)
  .finally(() => {
    ReactDOM.createRoot(document.getElementById('root')!).render(
      <React.StrictMode>
        <ToastProvider>
          <App />
        </ToastProvider>
      </React.StrictMode>,
    );
  });
