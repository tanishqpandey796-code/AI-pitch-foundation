import { cn } from '@/utils/cn';
import LoadingSpinner from './LoadingSpinner';

const VARIANT_CLASSES = {
  primary:
    'bg-primary text-white hover:bg-primary-hover shadow-sm border border-transparent',
  secondary:
    'bg-secondary text-white hover:bg-secondary-hover shadow-sm border border-transparent',
  outline:
    'bg-surface text-ink border border-border hover:bg-background',
  ghost:
    'bg-transparent text-ink-secondary border border-transparent hover:bg-background hover:text-ink',
  danger:
    'bg-error text-white hover:bg-red-700 shadow-sm border border-transparent',
};

const SIZE_CLASSES = {
  sm: 'min-h-[36px] px-3 py-1.5 text-xs gap-1.5',
  md: 'min-h-[42px] px-4 py-2 text-sm gap-2',
  lg: 'min-h-[48px] px-5 py-2.5 text-base gap-2.5',
};

/**
 * Reusable accessible button supporting variants, sizes, icons, loading state,
 * and polymorphic rendering (e.g., `as={Link}`) to avoid nested interactive elements.
 */
export default function Button({
  as: Component = 'button',
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  loading = false,
  disabled = false,
  fullWidth = false,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  className,
  ...props
}) {
  const isNativeButton = Component === 'button';
  const isDisabled = disabled || loading;

  return (
    <Component
      {...(isNativeButton ? { type, disabled: isDisabled } : {})}
      aria-disabled={!isNativeButton && isDisabled ? true : undefined}
      className={cn(
        'inline-flex items-center justify-center rounded-lg font-medium transition-colors duration-150',
        isDisabled && 'opacity-50 pointer-events-none cursor-not-allowed',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        fullWidth && 'w-full',
        className
      )}
      {...props}
    >
      {loading ? (
        <LoadingSpinner size="sm" className="text-current" />
      ) : (
        LeftIcon && <LeftIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
      )}
      {children && <span>{children}</span>}
      {!loading && RightIcon && (
        <RightIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
      )}
    </Component>
  );
}
