/**
 * FILE: PageState.tsx
 * PURPOSE: Supplies the two reusable status views used while pages load data or fail to load it. LoadingState shows an optional custom message, while ErrorState shows a Bootstrap danger alert and an optional "Try again" button whose handler is provided by the caller. These components centralize the placeholder markup that would otherwise be duplicated in every data-fetching page.
 * CONTEXT: shared UI components for loading and error states
 */
/**
 * LoadingStateProps
 * Objective: Describes the optional props accepted by LoadingState.
 * Input: label — optional string that overrides the default "Loading..." message.
 * Output: TypeScript interface consumed by the LoadingState component.
 * Data flow: Passed from pages that want a more specific loading description.
 */
interface LoadingStateProps {
  label?: string;
}

/**
 * LoadingState
 * Objective: Renders a simple container with a status message shown while data is being fetched.
 * Input: { label } — LoadingStateProps; label is an optional string defaulting to "Loading...".
 * Output: JSX.Element containing a Bootstrap container and paragraph.
 * Data flow: Receives only its prop; it reads no context, state, or API data.
 */
export function LoadingState({ label = "Loading..." }: LoadingStateProps) {
  return (
    <main className="container mt-4">
      <p>{label}</p>
    </main>
  );
}

/**
 * ErrorStateProps
 * Objective: Describes the props accepted by ErrorState.
 * Input: message — string displayed in the danger alert; onRetry — optional callback invoked by the "Try again" button.
 * Output: TypeScript interface consumed by the ErrorState component.
 * Data flow: Callers supply the error text and, when retry is possible, a handler that re-runs their data request.
 */
interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
}

/**
 * ErrorState
 * Objective: Displays an error alert and, when a retry callback is supplied, a button that lets the user repeat the failed operation.
 * Input: { message, onRetry } — ErrorStateProps; message is the error text and onRetry is an optional zero-argument callback.
 * Output: JSX.Element containing the alert and, conditionally, the retry button.
 * Data flow: Calls the caller-provided onRetry callback on click; it performs no request itself.
 */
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
