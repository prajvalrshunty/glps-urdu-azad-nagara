import { Suspense, lazy } from 'react';
import { HelmetProvider } from 'react-helmet-async';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AdminAuthProvider } from './context/AdminAuthContext';
import { SchoolProvider } from './context/SchoolContext';
import HomePage from './pages/HomePage';

const AboutPage = lazy(() => import('./pages/AboutPage'));
const ReportCardPage = lazy(() => import('./pages/ReportCardPage'));
const FacilitiesPage = lazy(() => import('./pages/FacilitiesPage'));
const StaffPage = lazy(() => import('./pages/StaffPage'));
const ProgrammesPage = lazy(() => import('./pages/ProgrammesPage'));
const NoticesPage = lazy(() => import('./pages/NoticesPage'));
const NoticeDetailPage = lazy(() => import('./pages/NoticeDetailPage'));
const EventsPage = lazy(() => import('./pages/EventsPage'));
const GalleryPage = lazy(() => import('./pages/GalleryPage'));
const AdmissionsPage = lazy(() => import('./pages/AdmissionsPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const PrivacyPage = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.PrivacyPage })),
);
const TermsPage = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.TermsPage })),
);
const AccessibilityPage = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.AccessibilityPage })),
);
const NotFoundPage = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.NotFoundPage })),
);

const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage'));
const AdminChangePasswordPage = lazy(
  () => import('./pages/admin/AdminChangePasswordPage'),
);
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const AdminSchoolStatsPage = lazy(
  () => import('./pages/admin/AdminSchoolStatsPage'),
);
const AdminNoticesPage = lazy(() => import('./pages/admin/AdminNoticesPage'));
const AdminEventsPage = lazy(() => import('./pages/admin/AdminEventsPage'));
const AdminGalleryPage = lazy(() => import('./pages/admin/AdminGalleryPage'));
const AdminStaffPagesPage = lazy(
  () => import('./pages/admin/AdminStaffPagesPage'),
);
const AdminInboxPage = lazy(() => import('./pages/admin/AdminInboxPage'));
const AdminSettingsPage = lazy(() => import('./pages/admin/AdminSettingsPage'));
const AdminUsersPage = lazy(() => import('./pages/admin/AdminUsersPage'));

function PageFallback() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 text-center text-sm text-gray-500">
      Loading...
    </div>
  );
}

export default function App() {
  return (
    <HelmetProvider>
      <SchoolProvider>
        <BrowserRouter>
          <Suspense fallback={<PageFallback />}>
            <Routes>
                <Route
                  path="/"
                  element={
                    <Layout>
                      <HomePage />
                    </Layout>
                  }
                />
                <Route
                  path="/about"
                  element={
                    <Layout>
                      <AboutPage />
                    </Layout>
                  }
                />
                <Route
                  path="/report-card"
                  element={
                    <Layout>
                      <ReportCardPage />
                    </Layout>
                  }
                />
                <Route
                  path="/facilities"
                  element={
                    <Layout>
                      <FacilitiesPage />
                    </Layout>
                  }
                />
                <Route
                  path="/staff"
                  element={
                    <Layout>
                      <StaffPage />
                    </Layout>
                  }
                />
                <Route
                  path="/programmes"
                  element={
                    <Layout>
                      <ProgrammesPage />
                    </Layout>
                  }
                />
                <Route
                  path="/notices"
                  element={
                    <Layout>
                      <NoticesPage />
                    </Layout>
                  }
                />
                <Route
                  path="/notices/:id"
                  element={
                    <Layout>
                      <NoticeDetailPage />
                    </Layout>
                  }
                />
                <Route
                  path="/events"
                  element={
                    <Layout>
                      <EventsPage />
                    </Layout>
                  }
                />
                <Route
                  path="/gallery"
                  element={
                    <Layout>
                      <GalleryPage />
                    </Layout>
                  }
                />
                <Route
                  path="/admissions"
                  element={
                    <Layout>
                      <AdmissionsPage />
                    </Layout>
                  }
                />
                <Route
                  path="/contact"
                  element={
                    <Layout>
                      <ContactPage />
                    </Layout>
                  }
                />
                <Route
                  path="/privacy"
                  element={
                    <Layout>
                      <PrivacyPage />
                    </Layout>
                  }
                />
                <Route
                  path="/terms"
                  element={
                    <Layout>
                      <TermsPage />
                    </Layout>
                  }
                />
                <Route
                  path="/accessibility"
                  element={
                    <Layout>
                      <AccessibilityPage />
                    </Layout>
                  }
                />

                {/* Admin Routes */}
                <Route
                  path="/admin/login"
                  element={
                    <AdminAuthProvider>
                      <AdminLoginPage />
                    </AdminAuthProvider>
                  }
                />
                <Route
                  path="/admin/change-password"
                  element={
                    <AdminAuthProvider>
                      <AdminChangePasswordPage />
                    </AdminAuthProvider>
                  }
                />
                <Route
                  path="/admin"
                  element={
                    <AdminAuthProvider>
                      <AdminLayout />
                    </AdminAuthProvider>
                  }
                >
                  <Route index element={<AdminDashboardPage />} />
                  <Route path="school-stats" element={<AdminSchoolStatsPage />} />
                  <Route path="notices" element={<AdminNoticesPage />} />
                  <Route path="events" element={<AdminEventsPage />} />
                  <Route path="gallery" element={<AdminGalleryPage />} />
                  <Route path="staff-pages" element={<AdminStaffPagesPage />} />
                  <Route path="inbox" element={<AdminInboxPage />} />
                  <Route path="settings" element={<AdminSettingsPage />} />
                  <Route path="users" element={<AdminUsersPage />} />
                </Route>

                <Route
                  path="*"
                  element={
                    <Layout>
                      <NotFoundPage />
                    </Layout>
                  }
                />
              </Routes>
            </Suspense>
          </BrowserRouter>
      </SchoolProvider>
    </HelmetProvider>
  );
}
