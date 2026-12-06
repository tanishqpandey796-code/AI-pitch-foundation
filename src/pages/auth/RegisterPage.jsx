import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, User, Mail, Lock, Info } from 'lucide-react';
import { Button, Card, Input, Select } from '@/components/common';

const ROLE_OPTIONS = [
  { value: 'customer', label: 'Customer (Book local services)' },
  { value: 'worker', label: 'Service Professional (Offer services)' },
];

/**
 * Registration page shell. Account creation API will be connected later.
 */
export default function RegisterPage() {
  const [formState, setFormState] = useState({
    fullName: '',
    email: '',
    role: 'customer',
    password: '',
  });
  const [notice, setNotice] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setNotice(
      'Registration UI is ready. Backend registration endpoints are not connected in this foundation build.'
    );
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
            Join the direct local services platform as a customer or professional.
          </p>
        </div>

        <Card padding="lg">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Full name"
              name="fullName"
              type="text"
              placeholder="Alex Morgan"
              leftIcon={User}
              value={formState.fullName}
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

            <Input
              label="Password"
              name="password"
              type="password"
              placeholder="Create a strong password"
              leftIcon={Lock}
              value={formState.password}
              onChange={handleChange}
              required
            />

            {notice && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-lg border border-primary/20 bg-primary-light p-3 text-xs text-primary"
              >
                <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{notice}</span>
              </div>
            )}

            <Button type="submit" variant="primary" fullWidth size="lg">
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
