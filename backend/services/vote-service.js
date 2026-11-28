/**
 * FILE: vote-service.js
 * PURPOSE: Coordinates community verification votes and their side effects on counters and statuses. It validates the vote value, creates or changes the user's vote, adjusts valid/invalid counters and the user's votesCast total, recomputes trustScore, applies the 100-vote rule that verifies or deletes an opportunity, and cascades deletions when an opportunity is rejected.
 * CONTEXT: This file is part of the backend service layer and is called by the verification routes. It coordinates the Vote, User, and Opportunity models and uses the internal deleteOpportunityCascade helper to remove every reference to a rejected opportunity.
 */

import { Opportunity } from "../models/Opportunity.js";
import { Vote } from "../models/Vote.js";
import { User } from "../models/User.js";

const VALID_VALUES = ["valid", "invalid"];

// Deletes the opportunity and everything that points to it.
/**
 * deleteOpportunityCascade
 * Objective: Remove an opportunity that failed community verification together with every document and counter that still refers to it, so stale votes and profile data are not left behind.
 * Input: opportunity: Opportunity document — the opportunity to delete, including its _id and optional createdBy id.
 * Output: Promise<void> — resolves after decrementing votesCast for each voter, deleting all Vote documents for the opportunity, pulling its id from the creator's createdOpportunities list, and deleting the opportunity itself.
 */
const deleteOpportunityCascade = async (opportunity) => {
  const votes = await Vote.find({ opportunity: opportunity._id }).lean();

  // Each existing vote had added one to the voter's counter.
  for (const vote of votes) {
    await User.updateOne({ _id: vote.user }, { $inc: { votesCast: -1 } });
  }

  await Vote.deleteMany({ opportunity: opportunity._id });

  if (opportunity.createdBy) {
    await User.updateOne(
      { _id: opportunity.createdBy },
      { $pull: { createdOpportunities: opportunity._id } }
    );
  }

  await Opportunity.findByIdAndDelete(opportunity._id);
};

// Creates, keeps or changes the user's vote and applies the 100-vote rule.
/**
 * castVote
 * Objective: Record a user's "valid"/"invalid" judgment on an opportunity, keeping the user's vote counter, the opportunity's two vote counts, and its trustScore in sync; once at least 100 votes exist the opportunity is either marked Verified or deleted when trust is too low.
 * Input: userId: string | ObjectId — the voter's user id; opportunityId: string | ObjectId — the opportunity being judged; value: string — must be exactly "valid" or "invalid".
 * Output: Promise<{ outcome: string, statusBefore: string | undefined }> — outcome is "invalid_value" for an unsupported value, "not_found" when the opportunity does not exist, "deleted" when the 100-vote rule removed it, or "saved" after persisting the vote and counters; statusBefore reports the opportunity's verification status before the operation.
 */
export const castVote = async (userId, opportunityId, value) => {
  if (!VALID_VALUES.includes(value)) return { outcome: "invalid_value" };

  const opportunity = await Opportunity.findById(opportunityId)
    .catch((dbError) => console.error(dbError.message));
  if (!opportunity) return { outcome: "not_found" };

  const statusBefore = opportunity.status;

  const existingVote = await Vote.findOne({ user: userId, opportunity: opportunityId })
    .catch((dbError) => console.error(dbError.message));

  opportunity.validVotes = opportunity.validVotes || 0;
  opportunity.invalidVotes = opportunity.invalidVotes || 0;

  if (!existingVote) {
    // First vote: create the document and count it.
    await Vote.create({ user: userId, opportunity: opportunityId, value });
    if (value === "valid") opportunity.validVotes += 1;
    else opportunity.invalidVotes += 1;
    await User.updateOne({ _id: userId }, { $inc: { votesCast: 1 } });
  } else if (existingVote.value !== value) {
    // Changing the vote moves one count from one side to the other.
    existingVote.value = value;
    await existingVote.save();
    if (value === "valid") {
      opportunity.validVotes += 1;
      opportunity.invalidVotes = Math.max(0, opportunity.invalidVotes - 1);
    } else {
      opportunity.invalidVotes += 1;
      opportunity.validVotes = Math.max(0, opportunity.validVotes - 1);
    }
  }

  const total = opportunity.validVotes + opportunity.invalidVotes;
  opportunity.trustScore = total
    ? Math.round((opportunity.validVotes / total) * 100)
    : 0;

  if (total >= 100) {
    if (opportunity.trustScore < 70) {
      await deleteOpportunityCascade(opportunity);
      return { outcome: "deleted", statusBefore };
    }
    opportunity.status = "Verified";
  }

  await opportunity.save();
  return { outcome: "saved", statusBefore };
};
