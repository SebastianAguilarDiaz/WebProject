import type { Badge } from "../types";

interface RankProgressProps {
  badges: Badge[];
  filled: number;
  rank: number;
}

// Shared by Verify and MyProfile. The five squares and the badge grid are
// rendered exactly as they were in the EJS templates.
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
