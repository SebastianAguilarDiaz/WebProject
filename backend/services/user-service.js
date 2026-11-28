import { User } from "../models/User.js";
import { Vote } from "../models/Vote.js";
import { Opportunity } from "../models/Opportunity.js";

// Returns a map { opportunityId: value } with the user's votes for the given ids.
export const getMyVotes = async (userId, opportunityIds) => {
  if (!userId || !opportunityIds || !opportunityIds.length) return {};

  const votes = await Vote.find({
    user: userId,
    opportunity: { $in: opportunityIds }
  }).lean();

  const map = {};
  for (const vote of votes) {
    map[String(vote.opportunity)] = vote.value;
  }
  return map;
};

// Returns the public data of the user, without the password hash.
export const getUserById = async (userId) => {
  return await User.findById(userId).select("name email votesCast").lean();
};

// Updates the display name of the signed-in user.
// Returns { user } on success or { error } with a readable message.
export const updateUserName = async (userId, name) => {
  const cleanName = String(name || "").trim();

  if (!cleanName) return { error: "Please enter your name." };
  if (cleanName.length > 80) {
    return { error: "The name cannot be longer than 80 characters." };
  }
  if (!userId) return { error: "User not found." };

  let updated;
  try {
    updated = await User.findByIdAndUpdate(
      userId,
      { name: cleanName },
      { new: true, runValidators: true }
    )
      .select("name email votesCast")
      .lean();
  } catch (dbError) {
    console.error(dbError.message);
    return { error: "Could not update the name. Please try again." };
  }

  if (!updated) return { error: "User not found." };

  return { user: updated };
};

// Returns top verifiers for the community verification leaderboard.
export const getLeaderboard = async (limit = 5) => {
  return await User.find({ votesCast: { $gt: 0 } })
    .sort({ votesCast: -1 })
    .limit(limit)
    .select("name votesCast")
    .lean()
    .catch((dbError) => {
      console.error(dbError.message);
      return [];
    });
};

// Builds the statistics shown on MyProfile and Verify.
export const getUserStats = async (userId) => {
  const [shared, verified, created, user, validVotes, invalidVotes] = await Promise.all([
    Opportunity.countDocuments({ createdBy: userId }),
    Opportunity.countDocuments({ createdBy: userId, status: "Verified" }),
    Opportunity.find({
      createdBy: userId,
      trustScore: { $exists: true, $ne: null }
    }).select("trustScore").lean(),
    User.findById(userId).select("votesCast").lean(),
    Vote.countDocuments({ user: userId, value: "valid" }),
    Vote.countDocuments({ user: userId, value: "invalid" })
  ]);

  // New opportunities without votes do not lower the average.
  const trustScore = created.length
    ? Math.round(
        created.reduce((sum, opportunity) => sum + (opportunity.trustScore || 0), 0) /
          created.length
      )
    : 0;

  const votesCast = user ? user.votesCast || 0 : 0;
  const currentRank = Math.min(5, 1 + Math.floor(votesCast / 10));

  let squaresFilled = 0;
  if (currentRank >= 5) {
    squaresFilled = 5;
  } else {
    const votesInCurrentLevel = votesCast % 10;
    squaresFilled = Math.min(5, Math.round((votesInCurrentLevel / 10) * 5));
  }

  const totalVotes = (validVotes || 0) + (invalidVotes || 0);
  const badges = [];

  if ((votesCast || 0) >= 1) {
    badges.push({
      key: "first-steps",
      label: "First steps",
      image: "/images/first-steps.png"
    });
  }

  if ((shared || 0) >= 1) {
    badges.push({
      key: "contributor",
      label: "Contributor",
      image: "/images/contributor.png"
    });
  }

  if (totalVotes >= 10 && (validVotes || 0) / totalVotes >= 0.8) {
    badges.push({
      key: "accuracy-champion",
      label: "Accuracy champion",
      image: "/images/Check.png"
    });
  }

  if ((invalidVotes || 0) >= 5) {
    badges.push({
      key: "community-protector",
      label: "Community protector",
      image: "/images/securityissue.png"
    });
  }

  if ((votesCast || 0) >= 50) {
    badges.push({
      key: "veteran-verifier",
      label: "Veteran verifier",
      image: "/images/veteran-verifier.png"
    });
  }

  return {
    shared,
    verified,
    trustScore,
    votesCast,
    rank: currentRank,
    currentRank,
    validVotes,
    invalidVotes,
    squaresFilled,
    badges
  };
};
