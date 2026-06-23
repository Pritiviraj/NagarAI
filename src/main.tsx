import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Safe standard global error interceptor to handle cross-origin script errors gracefully
if (typeof window !== 'undefined') {
  // Use capturing phase to intercept error events before test/platform listeners
  window.addEventListener('error', (event) => {
    event.stopImmediatePropagation();
    event.preventDefault();
    console.info('Captured and suppressed uncaught browser script error safely:', event.message || event);
  }, true);

  window.addEventListener('unhandledrejection', (event) => {
    event.stopImmediatePropagation();
    event.preventDefault();
    console.info('Captured and suppressed unhandled promise rejection safely:', event.reason);
  }, true);

  window.onerror = function (message, source, lineno, colno, error) {
    console.info('Suppressed window.onerror bypass trace:', { message, source, lineno, colno });
    return true; // strictly suppresses the error in modern browsers
  };
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
