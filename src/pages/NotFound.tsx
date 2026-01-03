import ErrorScreen from '../components/ErrorScreen';

export default function NotFound() {
  return (
    <div className="not-found-page">
      <ErrorScreen
        title="404 - Page Not Found"
        message="The page you're looking for doesn't exist or has been removed."
        actionLabel="Go to Home"
      />
    </div>
  );
}
