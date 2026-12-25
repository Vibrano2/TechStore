import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { installTranslateGuard } from './lib/translateGuard';

// Scoped guard so browser translation (e.g. Google Translate) cannot
// crash React's reconciler; see src/lib/translateGuard.ts (audit L5).
installTranslateGuard();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
