import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client'; // ✅ this is correct
import './index.css';
import App from './App.jsx';
import { AppProvider } from './assets/components/context.jsx';

const root = createRoot(document.getElementById("root"));
root.render(
  <StrictMode>
    <AppProvider>
      <App />
    </AppProvider>
  </StrictMode>
);
