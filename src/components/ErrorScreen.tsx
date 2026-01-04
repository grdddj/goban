import { useNavigate } from 'react-router-dom';

interface ErrorScreenProps {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function ErrorScreen({
  title,
  message,
  actionLabel = 'Back to Home',
  onAction,
}: ErrorScreenProps) {
  const navigate = useNavigate();

  const handleAction = () => {
    if (onAction) {
      onAction();
    } else {
      navigate('/');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-background">
      <div
        className="text-center bg-white rounded-xl max-w-md"
        style={{ padding: '32px', boxShadow: '0 8px 32px rgba(0,0,0,0.12)' }}
      >
        <div className="text-5xl mb-4">😕</div>
        <h2 className="text-xl font-semibold mb-2">{title}</h2>
        <p className="text-text-secondary mb-6">{message}</p>
        <button
          onClick={handleAction}
          className="px-6 py-3 bg-text-primary text-white rounded-lg cursor-pointer hover:bg-[#333] transition-colors"
          aria-label={actionLabel}
        >
          {actionLabel}
        </button>
      </div>
    </div>
  );
}
