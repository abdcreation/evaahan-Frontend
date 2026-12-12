import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { Splash } from './ui/Splash';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Splash>
        <App />
      </Splash>
    </BrowserRouter>
  </StrictMode>,
);
