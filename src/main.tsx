import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import AboutPage from './AboutPage';
import { LanguageProvider } from './i18n';
import './index.css';
import './App.css';

const page = window.location.pathname.endsWith('/about.html') ? <AboutPage /> : <App />;

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <LanguageProvider>{page}</LanguageProvider>
  </React.StrictMode>,
);
