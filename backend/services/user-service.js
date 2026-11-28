/**
 * FILE: user-service.js
 * PURPOSE: Provides profile and community-statistics operations for signed-in users. It fetches a user's existing votes for a set of opportunities, returns public profile data, updates the display name with validation, builds the verification leaderboard, and aggregates per-user counts, rank progress, trust score, and earned badges.
 * CONTEXT: This module is in the backend service layer and is called by the user and principal route modules. It reads and updates the User, Vote, and Opportunity models, and it never returns password hashes to callers.
 */

import { User } from "../models/User.js";
import { Vote } from "../models/Vote.js";
import { Opportunity } from "../models/Opportunity.js";

// Returns a map { opportunityId: value } with the user's votes for the given ids.
/**
 * getMyVotes
 * Objective: Let the client show which way the signed-in user already voted on each opportunity in a list, avoiding extra queries per card.
 * Input: userId: string | ObjectId — id of the current user; opportunityIds: Array<string | ObjectId> — ids of the opportunities being displayed.
 * Output: Promise<Object<string, string>> — a plain map from stringified opportunity id to vote value ("valid" or "invalid"); returns {} immediately when the user id or id list is missing/empty.
 */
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
/**
 * getUserById
 * Objective: Return the public profile fields of a user for MyProfile responses without loading or sending the password hash.
 * Input: userId: string | ObjectId — the MongoDB id of the user to look up.
 * Output: Promise<{ name: string, email: string, votesCast: number } | null> — a lean object containing the selected fields, or null when no user has that id.
 */
export const getUserById = async (userId) => {
  return await User.findById(userId).select("name email votesCast").lean();
};

// Updates the display name of the signed-in user.
// Returns { user } on success or { error } with a readable message.
/**
 * updateUserName
 * Objective: Change only the display name of the signed-in user after validating length and presence, returning public fields rather than the whole document.
 * Input: userId: string | ObjectId — id of the user to update; name: string — new display name, trimmed before validation and required to be at most 80 characters.
 * Output: Promise<{ user: { name: string, email: string, votesCast: number } } | { error: string }> — the updated lean user on success, or a readable error for empty input, overlong names, a missing id, a missing user, or a database failure.
 */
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
/**
 * getLeaderboard
 * Objective: Produce the community verification leaderboard by listing the users with the most votes cast.
 * Input: limit: number — maximum number of users to return, defaulting to 5.
 * Output: Promise<Array<{ name: string, votesCast: number }>> — lean user objects with votesCast greater than 0, sorted by votesCast descending; returns [] if the query fails (the error is logged).
 */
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
/**
 * getUserStats
 * Objective: Aggregate everything MyProfile and Verify need in one call: sharing and verification counts, average trust score of the user's created opportunities, vote totals and rank progress, and unlocked achievement badges.
 * Input: userId: string | ObjectId — id of the user whose statistics are being calculated.
 * Output: Promise<{ shared: number, verified: number, trustScore: number, votesCast: number, rank: number, currentRank: number, validVotes: number, invalidVotes: number, squaresFilled: number, badges: Array<{ key: string, label: string, image: string }> }> — computed statistics; trustScore averages only opportunities that have a score, rank is capped at 5 (one level per 10 votes), squaresFilled is the fractional progress toward the next rank, and badges are granted at the defined vote/contribution thresholds.
 */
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
