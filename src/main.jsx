import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles/base.css';
import './styles/site.css';
import './styles/depth.css';
import './styles/motion.css';

const isPortuguese = /^\/pt(\/|$)/.test(window.location.pathname);
const loadContent = isPortuguese ? import('./content/pt.js') : import('./content/en.js');

loadContent.then(({ default: content }) => {
  const root = document.getElementById('root');
  const app = (
    <StrictMode>
      <App content={content} />
    </StrictMode>
  );

  // The built pages are prerendered; `vite dev` serves an empty root.
  if (root.firstElementChild) {
    hydrateRoot(root, app);
  } else {
    document.documentElement.lang = content.htmlLang;
    createRoot(root).render(app);
  }
});
