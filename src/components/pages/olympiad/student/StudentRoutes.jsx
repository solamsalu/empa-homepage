// src/olympiad/pages/student/StudentRoutes.jsx
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';
import StudentRegister from './StudentRegister';
import StudentActivate from './StudentActivate';
import StudentLogin from './StudentLogin';
import StudentDashboard from './StudentDashboard';

export default function StudentRoutes() {
  return (
    <Routes>
      <Route path="register" element={<StudentRegister />} />
      <Route path="activate" element={<StudentActivate />} />
      <Route path="login" element={<StudentLogin />} />
      <Route
        path="dashboard"
        element={
          <ProtectedRoute roles={['student']}>
            <StudentDashboard />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/olympiad/student/login" replace />} />
    </Routes>
  );
}