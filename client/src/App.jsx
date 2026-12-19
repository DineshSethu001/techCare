import { lazy, Suspense } from 'react';
import { Outlet, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ToastProvider } from '@/context/ToastContext';
import { AuthProvider } from '@/context/AuthContext';
import PublicLayout from '@/components/layout/PublicLayout';
import ScrollToTop from '@/components/layout/ScrollToTop';
import { PageSpinner } from '@/components/ui';
import Home from '@/pages/Home';
import About from '@/pages/About';
import Services from '@/pages/Services';
import ServiceDetails from '@/pages/ServiceDetails';
import Faq from '@/pages/Faq';
import NotFound from '@/pages/NotFound';

// Form pages pull in react-hook-form + zod; load them on demand.
const RequestService = lazy(() => import('@/pages/RequestService'));
const TrackRequest = lazy(() => import('@/pages/TrackRequest'));
const Contact = lazy(() => import('@/pages/Contact'));

// Admin is split into its own chunks so public visitors never download it.
const AdminLayout = lazy(() => import('@/components/admin/AdminLayout'));
const Login = lazy(() => import('@/pages/admin/Login'));
const ForgotPassword = lazy(() => import('@/pages/admin/ForgotPassword'));
const ResetPassword = lazy(() => import('@/pages/admin/ResetPassword'));
const Dashboard = lazy(() => import('@/pages/admin/Dashboard'));
const Requests = lazy(() => import('@/pages/admin/Requests'));
const Technicians = lazy(() => import('@/pages/admin/Technicians'));
const Appointments = lazy(() => import('@/pages/admin/Appointments'));
const Invoices = lazy(() => import('@/pages/admin/Invoices'));
const Reviews = lazy(() => import('@/pages/admin/Reviews'));
const Enquiries = lazy(() => import('@/pages/admin/Enquiries'));
const ActivityLog = lazy(() => import('@/pages/admin/ActivityLog'));
const Settings = lazy(() => import('@/pages/admin/Settings'));

const Guards = {
  RequireAuth: lazy(() =>
    import('@/components/admin/guards').then((m) => ({ default: m.RequireAuth })),
  ),
  RequireRole: lazy(() =>
    import('@/components/admin/guards').then((m) => ({ default: m.RequireRole })),
  ),
};
const MANAGERS = ['superadmin', 'admin'];

function AdminRoot() {
  return (
    <AuthProvider>
      <Suspense fallback={<PageSpinner />}>
        <Outlet />
      </Suspense>
    </AuthProvider>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <ScrollToTop />
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<Home />} />
            <Route path="about" element={<About />} />
            <Route path="services" element={<Services />} />
            <Route path="services/:slug" element={<ServiceDetails />} />
            <Route path="request" element={<RequestService />} />
            <Route path="track" element={<TrackRequest />} />
            <Route path="contact" element={<Contact />} />
            <Route path="faq" element={<Faq />} />
            <Route path="*" element={<NotFound />} />
          </Route>

          <Route path="admin" element={<AdminRoot />}>
            <Route path="login" element={<Login />} />
            <Route path="forgot-password" element={<ForgotPassword />} />
            <Route path="reset-password" element={<ResetPassword />} />
            <Route element={<Guards.RequireAuth />}>
              <Route element={<AdminLayout />}>
                <Route index element={<Dashboard />} />
                <Route path="requests" element={<Requests />} />
                <Route path="appointments" element={<Appointments />} />
                <Route path="settings" element={<Settings />} />
                <Route element={<Guards.RequireRole roles={MANAGERS} />}>
                  <Route path="technicians" element={<Technicians />} />
                  <Route path="invoices" element={<Invoices />} />
                  <Route path="reviews" element={<Reviews />} />
                  <Route path="enquiries" element={<Enquiries />} />
                  <Route path="activity" element={<ActivityLog />} />
                </Route>
                <Route path="*" element={<NotFound />} />
              </Route>
            </Route>
          </Route>
        </Routes>
      </ToastProvider>
    </MotionConfig>
  );
}
