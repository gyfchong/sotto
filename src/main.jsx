import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import SettingsWindow from './SettingsWindow.jsx';
import './index.css';

const route = window.location.hash.replace('#', '') || '/';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {route === '/settings' ? <SettingsWindow /> : <App />}
  </React.StrictMode>,
);
