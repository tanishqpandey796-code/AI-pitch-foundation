import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, Mail, Lock, AlertCircle } from 'lucide-react';
import { Button, Card, Input } from '@/components/common';
import { getRoleHomePath, useAuth } from '@/context/AuthContext';
import { getApiErrorMessage } from '@/services/api';

/**
 * Real backend login page connected to POST /api/v1/auth/login.
 */
export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated, user } = useAuth();

  const [formState, setFormState] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const resolvePostLoginPath = (role) => {
    const requestedPath = location.state?.from?.pathname;
    if (requestedPath && requestedPath.startsWith(`/${role}/`)) {
      return requestedPath;
    }
    return getRoleHomePath(role);
  };

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(resolvePostLoginPath(user.role), { replace: true });
    }
  }, [isAuthenticated, user, navigate, location.state]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
    if (serverError) setServerError('');
  };

  const validate = () => {
    const next = {};
    if (
      !formState.email.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formState.email)
    ) {
      next.email = 'Enter a valid email address.';
    }
    if (!formState.password) {
      next.password = 'Password is required.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate() || submitting) return;

    setSubmitting(true);
    setServerError('');
    try {
      const loggedInUser = await login({
        email: formState.email.trim(),
        password: formState.password,
      });
      navigate(resolvePostLoginPath(loggedInUser.role), { replace: true });
    } catch (error) {
      setServerError(getApiErrorMessage(error, 'Sign in failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-background px-4 py-12 sm:px-6">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 text-center">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
              <ShieldCheck className="h-5 w-5 text-secondary" aria-hidden="true" />
            </span>
            <span className="text-xl font-bold tracking-tight text-ink">
              DirectPro
            </span>
          </Link>
          <h1 className="mt-5 text-2xl font-bold text-ink">
            Sign in to your account
          </h1>
          <p className="mt-1.5 text-sm text-ink-secondary">
            Access your customer, service professional, or admin workspace.
          </p>
        </div>

        <Card padding="lg">
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <Input
              label="Email address"
              name="email"
              type="email"
              placeholder="name@example.com"
              leftIcon={Mail}
              value={formState.email}
              error={errors.email}
              onChange={handleChange}
              required
            />

            <Input
              label="Password"
              name="password"
              type="password"
              placeholder="Enter your password"
              leftIcon={Lock}
              value={formState.password}
              error={errors.password}
              onChange={handleChange}
              required
            />

            {serverError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-error/25 bg-error-light p-3 text-xs text-error"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{serverError}</span>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              fullWidth
              size="lg"
              loading={submitting}
            >
              Sign In
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-secondary">
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              className="font-semibold text-primary hover:underline"
            >
              Create an account
            </Link>
          </p>
        </Card>

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="text-xs font-medium text-ink-secondary hover:text-ink"
          >
            &larr; Return to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
