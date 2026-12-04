import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Fontes empacotadas no projeto (sem depender do Google Fonts)
import '@fontsource-variable/newsreader/opsz.css';
import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
import App from './App';
import './ui/styles/global.css';

// React 18+: createRoot substitui o antigo ReactDOM.render visto na aula
createRoot(document.getElementById('app')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
