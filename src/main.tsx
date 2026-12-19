import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Register service worker for offline application shell & automatic update checks
registerSW({
  immediate: true,
  onOfflineReady() {
    // App shell is cached and ready for offline access
  },
});

createRoot(document.getElementById('root')!).render(<App />);
