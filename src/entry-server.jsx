import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App.jsx';
import en from './content/en.js';
import pt from './content/pt.js';
import { renderHead } from './seo/head.js';

const contents = { en, pt };

export function render(lang) {
  const html = renderToString(
    <StrictMode>
      <App content={contents[lang]} />
    </StrictMode>,
  );
  return { html, head: renderHead(lang) };
}
