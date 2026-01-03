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
  const badgeClasses =
    badge?.variant === 'error' ? 'text-error bg-error-bg' : 'text-success bg-success-bg';

  return (
    <header
      className="flex-shrink-0 flex items-center gap-4 bg-white border border-border rounded-2xl shadow-md"
      style={{ padding: '12px 16px' }}
    >
      <BackButton label={backLabel} />
      <div className="flex-1">
        <h1 className="text-xl font-semibold text-text-primary">{title}</h1>
        {subtitle && <p className="text-sm text-text-secondary">{subtitle}</p>}
      </div>
      {badge && (
        <span className={`px-3 py-1.5 text-sm font-medium rounded-full ${badgeClasses}`}>
          {badge.text}
        </span>
      )}
    </header>
  );
}
