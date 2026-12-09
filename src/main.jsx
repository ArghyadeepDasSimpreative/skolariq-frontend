import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import App from './App.jsx';

import { Provider } from 'react-redux';
import store from './redux/store.js';
import { CodingLanguagesProvider } from './context/CodingLanguageContext.jsx';
import { ProfileImageProvider } from './context/ProfileImageContext.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Provider store={store}>
        <CodingLanguagesProvider>
          <ProfileImageProvider>
            <App />
          </ProfileImageProvider>
        </CodingLanguagesProvider>
      </Provider>
    </BrowserRouter>
  </StrictMode>
);
