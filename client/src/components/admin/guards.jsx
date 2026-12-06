import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Button, EmptyState, PageSpinner } from '@/components/ui';

export function RequireAuth() {
  const { status } = useAuth();
  const location = useLocation();
  if (status === 'loading') return <PageSpinner label="Checking your session" />;
  if (status === 'anon') {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/admin/login?next=${next}`} replace />;
  }
  return <Outlet />;
}

export function RequireRole({ roles }) {
  const { admin } = useAuth();
  if (!roles.includes(admin?.role)) {
    return (
      <div className="card">
        <EmptyState
          icon={ShieldAlert}
          title="You don’t have access to this page"
          description="Ask a superadmin if you need this permission."
          action={<Button to="/admin">Back to dashboard</Button>}
        />
      </div>
    );
  }
  return <Outlet />;
}
