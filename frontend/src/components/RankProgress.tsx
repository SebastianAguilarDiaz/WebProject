/**
 * FILE: RankProgress.tsx
 * PURPOSE: Renders the badge collection and the five-square progress indicator that show a user's standing toward the next rank. It is shared by the Verify and MyProfile pages and reproduces the grid and square styling of the original EJS templates. The component is presentational: all badge data, the number of filled squares, and the rank value are supplied by the caller.
 * CONTEXT: shared UI component for displaying badges and rank progress
 */
import type { Badge } from "../types";

/**
 * RankProgressProps
 * Objective: Describes the data required to draw the badge grid and rank progress squares.
 * Input: badges — Badge[] with key, label, and image for each earned badge; filled — number of squares to highlight; rank — numeric rank used to decide whether "Max rank" is shown.
 * Output: TypeScript interface consumed by the RankProgress component.
 * Data flow: Callers derive these values from the profile or verify statistics returned by the API.
 */
interface RankProgressProps {
  badges: Badge[];
  filled: number;
  rank: number;
}

// Shared by Verify and MyProfile. The five squares and the badge grid are
// rendered exactly as they were in the EJS templates.
/**
 * RankProgress
 * Objective: Displays every badge with its image and label, five outline/filled squares representing progress to the next rank, and a "Max rank" note at rank five or higher.
 * Input: { badges, filled, rank } — RankProgressProps as described above.
 * Output: JSX.Element containing the badge grid and the progress row.
 * Data flow: Uses only the supplied props; performs no context reads or API requests.
 */
export default function RankProgress({ badges, filled, rank }: RankProgressProps) {
  return (
    <>
      <div className="row">
        <div className="col-3">
          <p className="card-text">BADGES</p>
        </div>
        <div className="col-9">
          <div className="row">
            {badges.map((badge) => (
              <div className="col-5" key={badge.key}>
                <img src={badge.image} alt={badge.label} className="badges-img" />
                <p>{badge.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="d-flex" style={{ alignItems: "center" }}>
        <p style={{ margin: "0px" }}>NEXT RANK PROGRESS:</p>
        {Array.from({ length: 5 }, (_, index) => (
          <div
            key={index}
            className={index < filled ? "green-squares" : "green-squares-outline"}
          ></div>
        ))}
        {rank >= 5 && <p style={{ margin: "0px 0px 0px 8px" }}>Max rank</p>}
      </div>
    </>
  );
}
