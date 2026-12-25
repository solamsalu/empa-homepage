import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import OlympiadSubNav from './components/OlympiadSubNav';
import PageSkeleton from './components/PageSkeleton';

const OlympiadHub    = lazy(() => import('./public/OlympiadHub'));
const TopScorersPage = lazy(() => import('./public/TopScorersPage'));
const WinnersPage    = lazy(() => import('./public/WinnersPage'));
const ResourcesPage  = lazy(() => import('./public/ResourcesPage')); // <-- ADD
const EventsPage     = lazy(() => import('./public/EventsPage'));    // <-- ADD
const VerifyCertPage = lazy(() => import('./public/VerifyCertPage'));

const StudentRoutes  = lazy(() => import('./student/StudentRoutes'));
const CenterRoutes   = lazy(() => import('./student/../center/CenterRoutes')); // or './center/CenterRoutes'
const AdminRoutes    = lazy(() => import('./student/../admin/AdminRoutes'));   // or './admin/AdminRoutes'

export default function OlympiadRoutes() {
  return (
    <AuthProvider>
      <div className="enmo-scope pt-8">
        <a href="#enmo-main" className="enmo-skip-link">Skip to main content</a>
        <OlympiadSubNav />
        <main id="enmo-main">
          <Suspense fallback={<PageSkeleton />}>
            <Routes>
              <Route index element={<OlympiadHub />} />
              <Route path="top-scorers" element={<TopScorersPage />} />
              <Route path="winners" element={<WinnersPage />} />
              <Route path="resources" element={<ResourcesPage />} />  {/* <-- ADD */}
              <Route path="events" element={<EventsPage />} />       {/* <-- ADD */}
              <Route path="verify" element={<VerifyCertPage />} />
              <Route path="verify/:code" element={<VerifyCertPage />} />

              <Route path="student/*" element={<StudentRoutes />} />
              <Route path="center/*"  element={<CenterRoutes />} />
              <Route path="admin/*"   element={<AdminRoutes />} />
              <Route path="*" element={<Navigate to="/olympiad" replace />} />
            </Routes>
          </Suspense>
        </main>
      </div>
    </AuthProvider>
  );
}