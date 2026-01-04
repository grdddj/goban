import BackButton from './BackButton';

interface BadgeProps {
  text: string;
  variant: 'success' | 'error';
}

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  backLabel?: string;
  badge?: BadgeProps;
}

export default function PageHeader({
  title,
  subtitle,
  backLabel = 'Back',
  badge,
}: PageHeaderProps) {
  return (
    <header
      className="flex-shrink-0 flex items-center gap-4 bg-surface rounded-2xl card"
      style={{
        padding: '14px 18px',
        animation: 'slideUp 0.4s ease-out',
      }}
    >
      <BackButton label={backLabel} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3">
          <h1
            className="text-xl font-medium text-text-primary truncate"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {title}
          </h1>
          {badge && (
            <span
              className={`badge ${badge.variant === 'error' ? 'badge-error' : 'badge-success'}`}
              aria-label={`Status: ${badge.text}`}
            >
              {badge.text}
            </span>
          )}
        </div>
        {subtitle && <p className="text-sm text-text-muted mt-0.5">{subtitle}</p>}
      </div>
    </header>
  );
}
