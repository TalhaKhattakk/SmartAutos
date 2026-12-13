import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { AppRouter } from './routes/AppRouter';
import { ToastContainer } from './components/ToastContainer';
import { ErrorBoundary } from './components/ErrorBoundary';

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AppProvider>
          <AppRouter />
          <ToastContainer />
        </AppProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
