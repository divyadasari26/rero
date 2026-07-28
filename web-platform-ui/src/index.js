import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';

// Suppress ResizeObserver loop errors from popping up the CRA Dev Overlay
window.addEventListener('error', (e) => {
  if (
    e.message && (
      e.message.includes('ResizeObserver') ||
      e.message.includes('undelivered notifications')
    )
  ) {
    e.stopImmediatePropagation();
    e.preventDefault();
  }
});

window.addEventListener('unhandledrejection', (e) => {
  if (
    e.reason && e.reason.message && (
      e.reason.message.includes('ResizeObserver') ||
      e.reason.message.includes('undelivered notifications')
    )
  ) {
    e.stopImmediatePropagation();
    e.preventDefault();
  }
});

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
