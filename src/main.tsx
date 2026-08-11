import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { seedIfNeeded } from './db/seed';
import './index.css';

seedIfNeeded()
  .catch(() => undefined)
  .finally(() => {
    ReactDOM.createRoot(document.getElementById('root')!).render(
      <React.StrictMode>
        <App />
      </React.StrictMode>,
    );
  });
