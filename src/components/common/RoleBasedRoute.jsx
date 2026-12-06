import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { getRoleHomePath, useAuth } from '@/context/AuthContext';
import Button from './Button';
import Card from './Card';

/**
 * Restricts route access to users matching `allowedRoles`.
 */
export default function RoleBasedRoute({ allowedRoles = [], children }) {
  const { user } = useAuth();

  if (!user || !allowedRoles.includes(user.role)) {
    const homePath = user ? getRoleHomePath(user.role) : '/login';
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <Card className="w-full max-w-md text-center" padding="lg">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-error-light text-error">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-xl font-bold text-ink">Access Restricted</h1>
          <p className="mt-2 text-sm text-ink-secondary">
            Your current account role ({user?.role || 'guest'}) does not have
            permission to view this portal.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Button as={Link} to={homePath} variant="primary">
              Go to Your Portal
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return children;
}
