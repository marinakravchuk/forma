import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { initializeStore } from './store';
import './styles.css';
import './account.css';
import './seller.css';

const root = document.getElementById('root')!;

initializeStore().then(() => {
  createRoot(root).render(<StrictMode><App /></StrictMode>);
}).catch(error => {
  root.textContent = error instanceof Error ? error.message : 'Could not load FORMA. Reload to try again.';
});
