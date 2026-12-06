import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ArrowRight,
  CalendarPlus,
  Star,
  Clock,
  CalendarCheck,
  ShieldCheck,
} from 'lucide-react';
import { Badge, Button, Card, CardHeader } from '@/components/common';
import {
  LocationSelector,
  WorkerCard,
  WorkerDetailModal,
} from '@/components/customer';
import {
  MOCK_WORKERS,
  POPULAR_SERVICES,
  SERVICE_CATEGORIES,
} from '@/data/customerMockData';
import { useCustomer } from '@/context/CustomerContext';

const BOOKING_STATUS_VARIANT = {
  Confirmed: 'success',
  'In Progress': 'secondary',
  Pending: 'primary',
  Completed: 'neutral',
  Cancelled: 'error',
};

/**
 * Customer Dashboard: search, categories, popular services, recommended workers,
 * recent bookings, and quick booking action.
 */
export default function CustomerDashboardPage() {
  const navigate = useNavigate();
  const {
    profile,
    selectedLocation,
    bookings,
    openBookingModal,
  } = useCustomer();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeWorker, setActiveWorker] = useState(null);

  const firstName = profile.fullName.split(' ')[0] || 'there';

  const featuredCategories = useMemo(
    () => SERVICE_CATEGORIES.slice(0, 6),
    []
  );

  const recommendedWorkers = useMemo(() => {
    const localFirst = [
      ...MOCK_WORKERS.filter((w) => w.location === selectedLocation),
      ...MOCK_WORKERS.filter((w) => w.location !== selectedLocation),
    ];
    return localFirst.slice(0, 3);
  }, [selectedLocation]);

  const recentBookings = useMemo(() => bookings.slice(0, 3), [bookings]);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      navigate('/customer/workers');
      return;
    }
    navigate(`/customer/workers?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <div className="space-y-8">
      {/* Welcome & Hero Search Section */}
      <section className="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" dot>
                Verified Local Professionals
              </Badge>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-secondary">
                <ShieldCheck className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                Direct booking, no middlemen
              </span>
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Welcome back, {firstName}
            </h1>
            <p className="mt-1.5 text-sm text-ink-secondary sm:text-base">
              Find and book trusted independent specialists serving{' '}
              <strong className="font-semibold text-ink">
                {selectedLocation}
              </strong>
              .
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <LocationSelector className="w-full sm:w-52" />
            <Button
              variant="primary"
              size="lg"
              leftIcon={CalendarPlus}
              onClick={() => openBookingModal()}
              className="w-full sm:w-auto"
            >
              Quick Book
            </Button>
          </div>
        </div>

        {/* Large Service Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          className="mt-6 flex flex-col gap-3 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-secondary"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              aria-label="Search local services or professionals"
              placeholder="Search for an electrician, plumber, AC repair, deep cleaning..."
              className="min-h-[48px] w-full rounded-xl border border-border bg-background pl-12 pr-4 text-sm text-ink placeholder:text-ink-secondary/80 transition-colors focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/15"
            />
          </div>
          <Button type="submit" variant="primary" size="lg" className="sm:px-7">
            Search Services
          </Button>
        </form>
      </section>

      {/* Service Categories */}
      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-ink">
              Service Categories
            </h2>
            <p className="text-sm text-ink-secondary">
              Choose a category to match with verified local professionals.
            </p>
          </div>
          <Button
            as={Link}
            to="/customer/services"
            variant="ghost"
            size="sm"
            rightIcon={ArrowRight}
          >
            All 12 Categories
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {featuredCategories.map((category) => {
            const Icon = category.icon;
            return (
              <Link
                key={category.id}
                to={`/customer/workers?category=${encodeURIComponent(category.name)}`}
                className="group flex flex-col items-start rounded-xl border border-border bg-surface p-4 shadow-card transition-all duration-150 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-elevated"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-light text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="mt-3 text-sm font-semibold text-ink">
                  {category.name}
                </span>
                <span className="mt-0.5 text-xs text-ink-secondary">
                  From ${category.startingPrice}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Popular Services */}
      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-ink">Popular Services</h2>
            <p className="text-sm text-ink-secondary">
              Most booked home services with transparent starting rates.
            </p>
          </div>
          <Button
            as={Link}
            to="/customer/services"
            variant="ghost"
            size="sm"
            rightIcon={ArrowRight}
          >
            Explore Catalog
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {POPULAR_SERVICES.map((service) => (
            <Card
              key={service.id}
              className="flex flex-col justify-between transition-shadow hover:shadow-elevated"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="primary">{service.category}</Badge>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink">
                    <Star
                      className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                      aria-hidden="true"
                    />
                    {service.rating}
                  </span>
                </div>
                <h3 className="mt-3 text-base font-semibold text-ink">
                  {service.title}
                </h3>
                <div className="mt-2 flex items-center gap-4 text-xs text-ink-secondary">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {service.duration}
                  </span>
                  <span>{service.bookingsCount}+ bookings</span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-3.5">
                <span className="text-sm font-semibold text-ink">
                  From ${service.startingPrice}
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    openBookingModal({
                      category: service.category,
                      serviceTitle: service.title,
                    })
                  }
                >
                  Quick Book
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Recommended Workers */}
      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-ink">
              Recommended Professionals
            </h2>
            <p className="text-sm text-ink-secondary">
              Top-rated verified workers near {selectedLocation}.
            </p>
          </div>
          <Button
            as={Link}
            to="/customer/workers"
            variant="ghost"
            size="sm"
            rightIcon={ArrowRight}
          >
            View All Workers
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {recommendedWorkers.map((worker) => (
            <WorkerCard
              key={worker.id}
              worker={worker}
              onViewDetails={setActiveWorker}
              onBookNow={(selected) =>
                openBookingModal({
                  category: selected.category,
                  workerId: selected.id,
                  serviceTitle: `${selected.category} Visit with ${selected.name}`,
                })
              }
            />
          ))}
        </div>
      </section>

      {/* Recent Bookings & Quick Booking CTA */}
      <section className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Recent Bookings"
            subtitle="Track upcoming and past direct service appointments."
            action={
              <Button
                as={Link}
                to="/customer/bookings"
                variant="outline"
                size="sm"
                rightIcon={ArrowRight}
              >
                All Bookings
              </Button>
            }
          />

          <div className="divide-y divide-border">
            {recentBookings.map((booking) => (
              <div
                key={booking.id}
                className="flex flex-col gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-primary">
                      {booking.id}
                    </span>
                    <Badge
                      variant={
                        BOOKING_STATUS_VARIANT[booking.status] || 'neutral'
                      }
                      dot
                    >
                      {booking.status}
                    </Badge>
                  </div>
                  <p className="mt-1 truncate text-sm font-semibold text-ink">
                    {booking.serviceTitle}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-secondary">
                    {booking.workerName} &middot; {booking.date} ({booking.timeSlot})
                  </p>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                  <span className="text-sm font-semibold text-ink">
                    ${booking.priceEstimate}
                  </span>
                  <Button
                    as={Link}
                    to="/customer/bookings"
                    variant="ghost"
                    size="sm"
                  >
                    Manage
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="flex flex-col justify-between bg-primary text-white border-primary">
          <div>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-secondary">
              <CalendarCheck className="h-6 w-6" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-lg font-semibold">
              Need a professional today?
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-white/80">
              Submit a direct request in under a minute. Pick your service,
              preferred arrival window, and connect straight with a verified
              specialist.
            </p>
          </div>

          <div className="mt-6">
            <Button
              variant="secondary"
              fullWidth
              size="lg"
              leftIcon={CalendarPlus}
              onClick={() => openBookingModal()}
            >
              Start Quick Booking
            </Button>
          </div>
        </Card>
      </section>

      <WorkerDetailModal
        worker={activeWorker}
        isOpen={Boolean(activeWorker)}
        onClose={() => setActiveWorker(null)}
        onBook={(selected) =>
          openBookingModal({
            category: selected.category,
            workerId: selected.id,
            serviceTitle: `${selected.category} Visit with ${selected.name}`,
          })
        }
      />
    </div>
  );
}
