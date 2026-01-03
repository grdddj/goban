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
      className="back-button group flex items-center gap-3 rounded-xl cursor-pointer transition-all active:scale-[0.97]"
      style={{
        padding: '10px 18px 10px 14px',
        background: 'linear-gradient(135deg, #1a1a1a 0%, #333 100%)',
        boxShadow: '0 4px 12px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.1)',
      }}
    >
      <span
        className="flex items-center justify-center text-white transition-transform group-hover:-translate-x-0.5"
        style={{ fontSize: '16px', width: '20px' }}
      >
        ←
      </span>
      <span
        className="text-white font-semibold"
        style={{ fontSize: '14px', letterSpacing: '0.3px' }}
      >
        {label}
      </span>
    </button>
  );
}
