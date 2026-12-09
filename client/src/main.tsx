import { createRoot } from 'react-dom/client'
import { Provider } from "react-redux";

import './index.css'
import App from './App.tsx'

import { store } from "./redux/store";
import AuthInitializer from './components/AuthInitializer.tsx';

createRoot(document.getElementById('root')!).render(
  <Provider store={store}>
    <AuthInitializer>
      <App />
    </AuthInitializer>
  </Provider>
)
