import { Card, CardHeader } from '@/components/common';

/**
 * Consistent section container for organizing Worker Profile sections.
 */
export default function ProfileSection({
  title,
  subtitle,
  action,
  children,
  className,
}) {
  return (
    <Card className={className}>
      <CardHeader title={title} subtitle={subtitle} action={action} />
      {children}
    </Card>
  );
}
