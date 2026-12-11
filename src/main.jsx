import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { registerEmiWebComponent } from './web-component';
import './styles/index.css';

// Register <loan-emi-calculator> Custom Element alongside the React app
registerEmiWebComponent();

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
