import { useNavigate } from 'react-router-dom';

interface BackButtonProps {
  label?: string;
  to?: string;
}

export default function BackButton({ label = 'Back', to = '/' }: BackButtonProps) {
  const navigate = useNavigate();

  return (
    <button
      onClick={() => navigate(to)}
      className="back-button group flex items-center gap-2 rounded-xl cursor-pointer transition-all duration-200 bg-text-primary text-surface hover:bg-[#2d2a26] active:scale-[0.97]"
      style={{
        padding: '10px 16px',
        boxShadow: '0 2px 8px rgba(26, 24, 22, 0.2)',
      }}
      aria-label={`Navigate back: ${label}`}
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="transition-transform duration-200 group-hover:-translate-x-0.5"
      >
        <line x1="19" y1="12" x2="5" y2="12" />
        <polyline points="12 19 5 12 12 5" />
      </svg>
      <span className="text-sm font-medium">{label}</span>
    </button>
  );
}
