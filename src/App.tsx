import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { Dashboard } from './pages/Dashboard';
import { loadFromLocalStorage } from './storage/local';

// Lazy load feature pages
const SEOGenerator = lazy(() => import('./pages/SEOGenerator').then(m => ({ default: m.SEOGenerator })));
const ContentGenerator = lazy(() => import('./pages/ContentGenerator').then(m => ({ default: m.ContentGenerator })));
const ScriptGenerator = lazy(() => import('./pages/ScriptGenerator').then(m => ({ default: m.ScriptGenerator })));
const Settings = lazy(() => import('./pages/Settings').then(m => ({ default: m.Settings })));
const SocialSEO = lazy(() => import('./pages/SocialSEO').then(m => ({ default: m.SocialSEO })));
const HashtagsKeywords = lazy(() => import('./pages/HashtagsKeywords').then(m => ({ default: m.HashtagsKeywords })));
const Repurpose = lazy(() => import('./pages/Repurpose').then(m => ({ default: m.Repurpose })));
const ContentPack = lazy(() => import('./pages/ContentPack').then(m => ({ default: m.ContentPack })));
const History = lazy(() => import('./pages/History').then(m => ({ default: m.History })));
const Projects = lazy(() => import('./pages/Projects').then(m => ({ default: m.Projects })));

const LoadingFallback = () => (
    <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>
);

export default function App() {
  // Apply theme on load
  useEffect(() => {
    const theme = loadFromLocalStorage('contentxai_theme', 'system');
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      root.classList.add(systemTheme);
    } else {
      root.classList.add(theme);
    }
  }, []);

  return (
    <BrowserRouter>
      <Suspense fallback={<AppLayout><LoadingFallback /></AppLayout>}>
        <Routes>
          <Route path="/" element={<AppLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="seo" element={<Suspense fallback={<LoadingFallback />}><SEOGenerator /></Suspense>} />
            <Route path="content" element={<Suspense fallback={<LoadingFallback />}><ContentGenerator /></Suspense>} />
            <Route path="scripts" element={<Suspense fallback={<LoadingFallback />}><ScriptGenerator /></Suspense>} />
            <Route path="settings" element={<Suspense fallback={<LoadingFallback />}><Settings /></Suspense>} />
            
            {/* Phase 3 & 4 pages */}
            <Route path="social-seo" element={<Suspense fallback={<LoadingFallback />}><SocialSEO /></Suspense>} />
            <Route path="hashtags" element={<Suspense fallback={<LoadingFallback />}><HashtagsKeywords /></Suspense>} />
            <Route path="repurpose" element={<Suspense fallback={<LoadingFallback />}><Repurpose /></Suspense>} />
            <Route path="content-pack" element={<Suspense fallback={<LoadingFallback />}><ContentPack /></Suspense>} />
            <Route path="history" element={<Suspense fallback={<LoadingFallback />}><History /></Suspense>} />
            <Route path="projects" element={<Suspense fallback={<LoadingFallback />}><Projects /></Suspense>} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}