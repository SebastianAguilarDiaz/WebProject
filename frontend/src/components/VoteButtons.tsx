import type { VoteValue } from "../types";

interface VoteButtonsProps {
  myVote: string | null;
  onVote: (value: VoteValue) => void;
  busy?: boolean;
}

// Keeps the exact disabled/selected states used by the EJS vote forms. React
// calls the API directly instead of submitting a form to a page route.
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
