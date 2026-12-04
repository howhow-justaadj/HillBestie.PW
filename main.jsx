import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

// Dynamically inject Web App Manifest so PWA works without a public/ subfolder
if (typeof document !== 'undefined') {
  const manifest = {
    name: 'HillBestie 雙人閨蜜療癒小山丘',
    short_name: 'HillBestie',
    start_url: '/',
    display: 'standalone',
    background_color: '#FAF6EE',
    theme_color: '#7BA05B',
    orientation: 'portrait',
  };
  const blob = new Blob([JSON.stringify(manifest)], { type: 'application/manifest+json' });
  const link = document.createElement('link');
  link.rel = 'manifest';
  link.href = URL.createObjectURL(blob);
  document.head.appendChild(link);
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
