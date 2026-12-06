import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  User,
  Mail,
  Phone,
  Lock,
  Briefcase,
  AlertCircle,
} from 'lucide-react';
import { Button, Card, Input, Select } from '@/components/common';
import { getRoleHomePath, useAuth } from '@/context/AuthContext';
import { getApiErrorMessage } from '@/services/api';

const ROLE_OPTIONS = [
  { value: 'customer', label: 'Customer (Book local services)' },
  { value: 'worker', label: 'Service Professional (Offer services)' },
];

/**
 * Real backend registration page connected to POST /api/v1/auth/register.
 * Public admin registration is strictly disallowed.
 */
export default function RegisterPage() {
  const navigate = useNavigate();
  const { register, isAuthenticated, user } = useAuth();

  const [formState, setFormState] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'customer',
    profession: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(getRoleHomePath(user.role), { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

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
    if (!formState.name.trim() || formState.name.trim().length < 2) {
      next.name = 'Full name must be at least 2 characters.';
    }
    if (
      !formState.email.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formState.email)
    ) {
      next.email = 'Enter a valid email address.';
    }
    if (!formState.phone.trim() || formState.phone.trim().length < 7) {
      next.phone = 'Phone number must be at least 7 characters.';
    }
    if (!formState.password || formState.password.length < 8) {
      next.password = 'Password must be at least 8 characters.';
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
      const payload = {
        name: formState.name.trim(),
        email: formState.email.trim(),
        phone: formState.phone.trim(),
        password: formState.password,
        role: formState.role === 'worker' ? 'worker' : 'customer',
      };
      if (payload.role === 'worker' && formState.profession.trim()) {
        payload.profession = formState.profession.trim();
      }

      const registeredUser = await register(payload);
      navigate(getRoleHomePath(registeredUser.role), { replace: true });
    } catch (error) {
      setServerError(getApiErrorMessage(error, 'Registration failed.'));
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
            Create your account
          </h1>
          <p className="mt-1.5 text-sm text-ink-secondary">
            Join the direct local services platform as a customer or
            professional.
          </p>
        </div>

        <Card padding="lg">
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <Input
              label="Full name"
              name="name"
              type="text"
              placeholder="Alex Morgan"
              leftIcon={User}
              value={formState.name}
              error={errors.name}
              onChange={handleChange}
              required
            />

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
              label="Phone number"
              name="phone"
              type="tel"
              placeholder="+1 555 234 5678"
              leftIcon={Phone}
              value={formState.phone}
              error={errors.phone}
              onChange={handleChange}
              required
            />

            <Select
              label="Account type"
              name="role"
              options={ROLE_OPTIONS}
              value={formState.role}
              onChange={handleChange}
              required
            />

            {formState.role === 'worker' && (
              <Input
                label="Primary Profession (Optional)"
                name="profession"
                type="text"
                placeholder="e.g. Master Electrician, Plumber"
                leftIcon={Briefcase}
                value={formState.profession}
                onChange={handleChange}
              />
            )}

            <Input
              label="Password"
              name="password"
              type="password"
              placeholder="Minimum 8 characters"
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
              Create Account
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-secondary">
            Already registered?{' '}
            <Link
              to="/login"
              className="font-semibold text-primary hover:underline"
            >
              Sign in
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
