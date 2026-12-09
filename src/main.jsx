import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { ScrollProvider } from './context/ScrollContext.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ScrollProvider><App /></ScrollProvider>
  </React.StrictMode>,
);
