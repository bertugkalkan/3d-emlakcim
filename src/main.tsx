import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './index.css';
import { initAvifSupport } from './presentation/stage/stageUtils';

// Prime one-time AVIF codec capability probe at boot before mount settles
void initAvifSupport();

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Root mount element #root not found in document.');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
