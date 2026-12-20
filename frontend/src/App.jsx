import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout';
import ErrorBoundary from './components/ErrorBoundary';
import { SettingsProvider } from './context/SettingsContext';
import { AuthProvider } from './context/AuthContext';

const LandingPage      = lazy(() => import('./pages/LandingPage'));
const DashboardPage    = lazy(() => import('./pages/DashboardPage'));
const SignToTextPage   = lazy(() => import('./pages/SignToTextPage'));
const SpeechToSignPage = lazy(() => import('./pages/SpeechToSignPage'));
const DictionaryPage   = lazy(() => import('./pages/DictionaryPage'));
const AboutPage        = lazy(() => import('./pages/AboutPage'));
const SettingsPage     = lazy(() => import('./pages/SettingsPage'));
const LoginPage        = lazy(() => import('./pages/LoginPage'));
const RegisterPage     = lazy(() => import('./pages/RegisterPage'));
const FeedbackAdminPage = lazy(() => import('./pages/FeedbackAdminPage'));
const QuickPhrasesPage  = lazy(() => import('./pages/QuickPhrasesPage'));

function PageLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3 text-slate-500">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <span className="text-sm font-medium">Loading page...</span>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <SettingsProvider>
        <BrowserRouter>
          <Layout>
            <ErrorBoundary>
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/sign-to-text" element={<SignToTextPage />} />
                  <Route path="/speech-to-sign" element={<SpeechToSignPage />} />
                  <Route path="/dictionary" element={<DictionaryPage />} />
                  <Route path="/quick-phrases" element={<QuickPhrasesPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/feedback" element={<FeedbackAdminPage />} />
                  {/* Fallback */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </Layout>
        </BrowserRouter>
      </SettingsProvider>
    </AuthProvider>
  );
}
