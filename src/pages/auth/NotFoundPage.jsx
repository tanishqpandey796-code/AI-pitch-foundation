import { Link } from 'react-router-dom';
import { Button, Card } from '@/components/common';

/**
 * Fallback view for unmatched routes.
 */
export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md text-center" padding="lg">
        <p className="text-sm font-semibold text-secondary">404</p>
        <h1 className="mt-2 text-2xl font-bold text-ink">Page not found</h1>
        <p className="mt-2 text-sm text-ink-secondary">
          The route you requested does not exist in this application.
        </p>
        <div className="mt-6 flex justify-center">
          <Button as={Link} to="/" variant="primary">
            Back to Home
          </Button>
        </div>
      </Card>
    </div>
  );
}
