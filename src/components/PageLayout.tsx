import type { ReactNode } from 'react';

interface PageLayoutProps {
  children: ReactNode;
  className?: string;
}

export default function PageLayout({ children, className = '' }: PageLayoutProps) {
  return (
    <div
      className={`flex flex-col h-screen bg-background overflow-hidden ${className}`}
      style={{ padding: '12px' }}
    >
      {children}
    </div>
  );
}
