import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  ArrowRight,
  Users,
  Briefcase,
  Settings,
  CheckCircle2,
} from 'lucide-react';
import { Button, Card, Badge } from '@/components/common';
import { getRoleHomePath, useAuth } from '@/context/AuthContext';

const PORTAL_CARDS = [
  {
    title: 'Customer Portal',
    description:
      'Browse local service categories, compare verified professionals, and manage direct bookings.',
    to: '/customer/dashboard',
    cta: 'Open Customer Area',
    icon: Users,
    badge: 'Customers',
    badgeVariant: 'primary',
  },
  {
    title: 'Worker Portal',
    description:
      'Review incoming job requests, manage scheduled bookings, and configure your service catalog.',
    to: '/worker/dashboard',
    cta: 'Open Worker Area',
    icon: Briefcase,
    badge: 'Professionals',
    badgeVariant: 'secondary',
  },
  {
    title: 'Admin Console',
    description:
      'Oversee verified professionals, customers, service categories, bookings, and platform reports.',
    to: '/admin/dashboard',
    cta: 'Open Admin Console',
    icon: Settings,
    badge: 'Operations',
    badgeVariant: 'neutral',
  },
];

const HIGHLIGHTS = [
  'Direct customer-to-professional connection with zero intermediary societies',
  'Verified service professionals across essential local categories',
  'Structured multi-role architecture for Customer, Worker, and Admin workflows',
];

/**
 * Public landing page introducing the direct local services platform.
 */
export default function HomePage() {
  const { isAuthenticated, user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-background text-ink">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white">
              <ShieldCheck className="h-5 w-5 text-secondary" aria-hidden="true" />
            </span>
            <span className="text-base font-bold tracking-tight text-ink">
              DirectPro
            </span>
          </Link>

          <div className="flex items-center gap-2.5">
            {isAuthenticated && user ? (
              <>
                <Button
                  as={Link}
                  to={getRoleHomePath(user.role)}
                  variant="primary"
                  size="sm"
                >
                  Open {user.role} Portal
                </Button>
                <Button variant="ghost" size="sm" onClick={logout}>
                  Sign Out
                </Button>
              </>
            ) : (
              <>
                <Button as={Link} to="/login" variant="ghost" size="sm">
                  Sign In
                </Button>
                <Button as={Link} to="/register" variant="primary" size="sm">
                  Get Started
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <section className="max-w-3xl">
          <Badge variant="secondary" dot>
            Direct Local Services Marketplace
          </Badge>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl">
            Book verified local professionals directly, with full clarity.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-secondary sm:text-lg">
            DirectPro connects homeowners and local clients directly with vetted
            independent tradespeople and specialists—no cooperative or society
            middlemen.
          </p>

          <ul className="mt-6 space-y-2.5">
            {HIGHLIGHTS.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-sm text-ink-secondary"
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-secondary"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button
              as={Link}
              to="/customer/dashboard"
              variant="primary"
              size="lg"
              rightIcon={ArrowRight}
            >
              Explore Customer Portal
            </Button>
            <Button as={Link} to="/register" variant="outline" size="lg">
              Create Account
            </Button>
          </div>
        </section>

        <section className="mt-14">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-ink">
              Application Areas
            </h2>
            <p className="mt-1 text-sm text-ink-secondary">
              Separate layouts and route hierarchies configured for each role.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {PORTAL_CARDS.map((portal) => {
              const Icon = portal.icon;
              return (
                <Card
                  key={portal.title}
                  className="flex flex-col justify-between transition-shadow hover:shadow-elevated"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-light text-primary">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <Badge variant={portal.badgeVariant}>
                        {portal.badge}
                      </Badge>
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-ink">
                      {portal.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                      {portal.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-2">
                    <Button
                      as={Link}
                      to={portal.to}
                      variant="outline"
                      fullWidth
                      rightIcon={ArrowRight}
                    >
                      {portal.cta}
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
