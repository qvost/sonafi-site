import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './styles.css';
import SanofiApp from './App';

const root = document.getElementById('root');
if (!root) throw new Error('The application mount point is missing.');
const app = (
  <StrictMode>
    <SanofiApp />
  </StrictMode>
);
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
