import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './App.css';
import './styles/gov-theme.css';

import Header from './components/Header';
import Footer from './components/Footer';

import { LoginPage, RegisterPage, ResetPasswordPage, ForcePasswordChangePage } from './modules/auth';
import { ProfilePage, ProfileEditPage, StaffProfilePage, StaffEditProfilePage, DocumentsPage, HelpPage, SecurityQuestionsSetupPage } from './modules/citizen';
import { AdminDashboard, CitizenDetailPage, PendingDocumentsPage, StaffManagementPage } from './modules/admin';
import {
  MyServiceRequestsPage,
  SubmitServiceRequestPage,
  EditServiceRequestPage,
  ServiceRequestDetailPage,
  AllServiceRequestsPage,
  AssignOfficerPage,
  OfficerDashboardPage,
  UpdateServiceRequestPage,
} from './modules/service-requests';
import { MyResolutionsPage, CreateResolutionPage, ResolutionDetailPage } from './modules/resolutions';
import {
  ComplianceDashboardPage,
  CreateComplianceRecordPage,
  ComplianceRecordDetailPage,
  CreateAuditPage,
  AuditDetailPage,
} from './modules/compliance';
import { MyFeedbackPage, SubmitFeedbackPage, LeaderboardPage } from './modules/feedback';
import { ReportsDashboardPage } from './modules/reports';
import { NotificationsPage } from './modules/notifications';
import { LandingPage, AboutPage } from './modules/common';

function PrivateRoute({ children, roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;

  if (user.mustChangePassword && window.location.pathname !== '/force-change-password') {
    return <Navigate to="/force-change-password" />;
  }
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;
  return children;
}

function ProfileSwitcher() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  return user.role === 'CITIZEN' ? <ProfilePage /> : <StaffProfilePage />;
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <>
      <Header />
      <main className="main-content">
        <Routes>
          <Route path="/login" element={user ? <Navigate to="/" /> : <LoginPage />} />
          <Route path="/register" element={user ? <Navigate to="/" /> : <RegisterPage />} />
          <Route path="/reset-password" element={user ? <Navigate to="/" /> : <ResetPasswordPage />} />
          <Route path="/force-change-password" element={
            user ? <ForcePasswordChangePage /> : <Navigate to="/login" />
          } />
          <Route path="/about" element={<AboutPage />} />

          <Route path="/profile" element={<ProfileSwitcher />} />
          <Route path="/profile/edit" element={
            <PrivateRoute roles={['CITIZEN']}><ProfileEditPage /></PrivateRoute>
          } />
          <Route path="/profile/edit-staff" element={
            <PrivateRoute roles={['SERVICE_OFFICER','DEPARTMENT_HEAD','COMPLIANCE_OFFICER']}>
              <StaffEditProfilePage />
            </PrivateRoute>
          } />
          <Route path="/documents" element={
            <PrivateRoute roles={['CITIZEN']}><DocumentsPage /></PrivateRoute>
          } />
          <Route path="/profile/security-questions" element={
            <PrivateRoute roles={['CITIZEN']}><SecurityQuestionsSetupPage /></PrivateRoute>
          } />
          <Route path="/help" element={
            <PrivateRoute roles={['CITIZEN']}>
              <HelpPage />
            </PrivateRoute>
          } />
          <Route path="/service-requests" element={
            <PrivateRoute roles={['CITIZEN']}><MyServiceRequestsPage /></PrivateRoute>
          } />
          <Route path="/service-requests/new" element={
            <PrivateRoute roles={['CITIZEN']}><SubmitServiceRequestPage /></PrivateRoute>
          } />
          <Route path="/service-requests/:requestId/edit" element={
            <PrivateRoute roles={['CITIZEN']}><EditServiceRequestPage /></PrivateRoute>
          } />

          <Route path="/admin" element={
            <PrivateRoute roles={['CITY_ADMINISTRATOR']}><AdminDashboard /></PrivateRoute>
          } />
          <Route path="/admin/citizens/:citizenId" element={
            <PrivateRoute roles={['CITY_ADMINISTRATOR']}><CitizenDetailPage /></PrivateRoute>
          } />
          <Route path="/admin/pending-documents" element={
            <PrivateRoute roles={['CITY_ADMINISTRATOR']}><PendingDocumentsPage /></PrivateRoute>
          } />
          <Route path="/admin/staff" element={
            <PrivateRoute roles={['CITY_ADMINISTRATOR']}><StaffManagementPage /></PrivateRoute>
          } />
          <Route path="/admin/service-requests" element={
            <PrivateRoute roles={['CITY_ADMINISTRATOR', 'DEPARTMENT_HEAD']}><AllServiceRequestsPage /></PrivateRoute>
          } />
          <Route path="/service-requests/:requestId/assign" element={
            <PrivateRoute roles={['CITY_ADMINISTRATOR', 'DEPARTMENT_HEAD']}><AssignOfficerPage /></PrivateRoute>
          } />

          <Route path="/officer/dashboard" element={
            <PrivateRoute roles={['SERVICE_OFFICER']}><OfficerDashboardPage /></PrivateRoute>
          } />
          <Route path="/service-requests/:requestId/update" element={
            <PrivateRoute roles={['SERVICE_OFFICER', 'DEPARTMENT_HEAD', 'CITY_ADMINISTRATOR']}><UpdateServiceRequestPage /></PrivateRoute>
          } />

          <Route path="/service-requests/:requestId" element={
            <PrivateRoute roles={['CITIZEN', 'SERVICE_OFFICER', 'DEPARTMENT_HEAD', 'CITY_ADMINISTRATOR']}><ServiceRequestDetailPage /></PrivateRoute>
          } />

          <Route path="/resolutions" element={
            <PrivateRoute roles={['SERVICE_OFFICER']}><MyResolutionsPage /></PrivateRoute>
          } />
          <Route path="/resolutions/create" element={
            <PrivateRoute roles={['SERVICE_OFFICER', 'DEPARTMENT_HEAD', 'CITY_ADMINISTRATOR']}><CreateResolutionPage /></PrivateRoute>
          } />
          <Route path="/resolutions/:resolutionId" element={
            <PrivateRoute roles={['SERVICE_OFFICER', 'DEPARTMENT_HEAD', 'CITY_ADMINISTRATOR']}><ResolutionDetailPage /></PrivateRoute>
          } />

          <Route path="/compliance" element={
            <PrivateRoute roles={['COMPLIANCE_OFFICER', 'CITY_ADMINISTRATOR']}><ComplianceDashboardPage /></PrivateRoute>
          } />
          <Route path="/compliance/records/new" element={
            <PrivateRoute roles={['COMPLIANCE_OFFICER', 'CITY_ADMINISTRATOR']}><CreateComplianceRecordPage /></PrivateRoute>
          } />
          <Route path="/compliance/records/:complianceId" element={
            <PrivateRoute roles={['COMPLIANCE_OFFICER', 'CITY_ADMINISTRATOR']}><ComplianceRecordDetailPage /></PrivateRoute>
          } />
          <Route path="/compliance/audits/new" element={
            <PrivateRoute roles={['COMPLIANCE_OFFICER', 'CITY_ADMINISTRATOR']}><CreateAuditPage /></PrivateRoute>
          } />
          <Route path="/compliance/audits/:auditId" element={
            <PrivateRoute roles={['COMPLIANCE_OFFICER', 'CITY_ADMINISTRATOR']}><AuditDetailPage /></PrivateRoute>
          } />

          <Route path="/feedback" element={
            <PrivateRoute roles={['CITIZEN']}><MyFeedbackPage /></PrivateRoute>
          } />
          <Route path="/feedback/submit/:requestId" element={
            <PrivateRoute roles={['CITIZEN']}><SubmitFeedbackPage /></PrivateRoute>
          } />
          <Route path="/leaderboard" element={
            <PrivateRoute roles={['SERVICE_OFFICER', 'DEPARTMENT_HEAD', 'CITY_ADMINISTRATOR', 'COMPLIANCE_OFFICER']}><LeaderboardPage /></PrivateRoute>
          } />

          <Route path="/reports" element={
            <PrivateRoute roles={['DEPARTMENT_HEAD', 'CITY_ADMINISTRATOR', 'COMPLIANCE_OFFICER']}><ReportsDashboardPage /></PrivateRoute>
          } />

          <Route path="/notifications" element={
            <PrivateRoute roles={['CITIZEN', 'SERVICE_OFFICER', 'DEPARTMENT_HEAD', 'CITY_ADMINISTRATOR', 'COMPLIANCE_OFFICER']}><NotificationsPage /></PrivateRoute>
          } />

          <Route path="/" element={
            user
              ? user.role === 'CITY_ADMINISTRATOR' ? <Navigate to="/admin" />
              : user.role === 'SERVICE_OFFICER' ? <Navigate to="/officer/dashboard" />
              : user.role === 'DEPARTMENT_HEAD' ? <Navigate to="/admin/service-requests" />
              : user.role === 'COMPLIANCE_OFFICER' ? <Navigate to="/compliance" />
              : <Navigate to="/profile" />
              : <LandingPage />
          } />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
      <Footer />
      <ToastContainer position="top-right" autoClose={3000} />
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
