/**
 * FILE: VoteButtons.tsx
 * PURPOSE: Provides the two voting buttons used on verification and opportunity detail pages, preserving the selected and disabled states of the original EJS vote forms. A vote the user has already cast is shown as a disabled selected button, while the available vote is enabled unless the parent marks the UI as busy. Clicking a button delegates the actual API call to the parent through an onVote callback.
 * CONTEXT: shared UI component for casting valid/invalid votes
 */
import type { VoteValue } from "../types";

/**
 * VoteButtonsProps
 * Objective: Describes the props that control which vote is selected and how clicks are reported.
 * Input: myVote — string | null, the current vote ("valid" or "invalid") or null when none has been cast; onVote — callback receiving a VoteValue; busy — optional boolean that disables clickable buttons while a request is running.
 * Output: TypeScript interface consumed by the VoteButtons component.
 * Data flow: Pages pass the myVote value from their fetched data and handle onVote by posting to the vote API.
 */
interface VoteButtonsProps {
  myVote: string | null;
  onVote: (value: VoteValue) => void;
  busy?: boolean;
}

// Keeps the exact disabled/selected states used by the EJS vote forms. React
// calls the API directly instead of submitting a form to a page route.
/**
 * VoteButtons
 * Objective: Renders "Vote: Valid" and "Vote: Invalid/inaccurate" buttons, showing the existing vote as selected and disabling interaction while a request is in progress.
 * Input: { myVote, onVote, busy = false } — VoteButtonsProps with a default for busy.
 * Output: JSX.Element containing the two styled buttons.
 * Data flow: Calls onVote("valid") or onVote("invalid") on click; it reads no context and makes no request itself.
 */
export default function VoteButtons({ myVote, onVote, busy = false }: VoteButtonsProps) {
  return (
    <div>
      {myVote === "valid" ? (
        <button type="button" disabled className="btn btn-success btn-vote is-selected">
          <i className="bi bi-check-lg me-2"></i>Vote: Valid
        </button>
      ) : (
        <button
          type="button"
          disabled={busy}
          onClick={() => onVote("valid")}
          className="btn btn-success btn-vote"
        >
          <i className="bi bi-check-lg me-2"></i>Vote: Valid
        </button>
      )}

      {myVote === "invalid" ? (
        <button type="button" disabled className="btn btn-danger btn-vote is-selected">
          <i className="bi bi-x-lg me-2"></i>Vote: Invalid/inaccurate
        </button>
      ) : (
        <button
          type="button"
          disabled={busy}
          onClick={() => onVote("invalid")}
          className="btn btn-danger btn-vote"
        >
          <i className="bi bi-x-lg me-2"></i>Vote: Invalid/inaccurate
        </button>
      )}
    </div>
  );
}
