import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import ErrorBoundary from './components/ErrorBoundary/ErrorBoundary.jsx';
import { GoogleOAuthProvider } from '@react-oauth/google';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "604728690946-ll41g33r5o2mursrdc29pkfvmv6s86if.apps.googleusercontent.com";

const rootElement = document.getElementById('root');

if (rootElement) {
  const root = ReactDOM.createRoot(rootElement);
  
  root.render(
    <React.StrictMode>
      <ErrorBoundary>
        <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
          <App />
        </GoogleOAuthProvider>
      </ErrorBoundary>
    </React.StrictMode>
  );

  const loader = document.getElementById('initial-loader');
  if (loader) {
    // Add a small delay for a smooth fade out if you want, 
    // or just remove it immediately:
    loader.style.opacity = '0';
    setTimeout(() => loader.remove(), 300); 
  }
}
