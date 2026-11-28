interface LoadingStateProps {
  label?: string;
}

export function LoadingState({ label = "Loading..." }: LoadingStateProps) {
  return (
    <main className="container mt-4">
      <p>{label}</p>
    </main>
  );
}

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <main className="container mt-4">
      <div className="alert alert-danger" role="alert">
        {message}
      </div>
      {onRetry && (
        <button type="button" className="btn btn-outline-secondary" onClick={onRetry}>
          Try again
        </button>
      )}
    </main>
  );
}
