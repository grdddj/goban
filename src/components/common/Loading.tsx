import Spinner from '../Spinner';

interface LoadingProps {
  message?: string;
}

export default function Loading({ message = 'Loading...' }: LoadingProps) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-text-secondary">
      <div className="mb-4">
        <Spinner size="md" />
      </div>
      <p>{message}</p>
    </div>
  );
}
