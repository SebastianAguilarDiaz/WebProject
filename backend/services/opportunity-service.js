/**
 * FILE: opportunity-service.js
 * PURPOSE: Provides the data-access operations for opportunities used by the REST API. It creates opportunities with a forced "Pending" status while keeping the creator's denormalized list in sync, finds single or filtered lists, computes the three most-voted verified opportunities for the featured section, and translates Explore checkbox and search input into a MongoDB filter.
 * CONTEXT: This module belongs to the backend service layer. Route modules under src/routes call these functions, which in turn use the Opportunity and User Mongoose models; database errors are generally logged and converted to undefined rather than thrown.
 */

import { Opportunity } from "../models/Opportunity.js";
import { User } from "../models/User.js";

// Creates a new opportunity and returns it. On a database error it logs the
// message and returns undefined.
/**
 * createOpportunity
 * Objective: Persist a new opportunity submitted for the community, force its verification status to "Pending", and add its id to the creator's denormalized createdOpportunities list so profile statistics stay consistent.
 * Input: data: object — opportunity fields from the request (title, type, area, gradeLevels, description, createdBy, and optional imageUrl, deadline, location, url, tags); any supplied status is overwritten with "Pending".
 * Output: Promise<Opportunity | undefined> — the created Mongoose document, or undefined if insertion failed (the database error is logged); a failure to update the creator's list is logged but does not discard the created document.
 */
export const createOpportunity = async (data) => {
  // The author comes from the session and the status is always pending.
  const opportunity = await Opportunity.create({
    ...data,
    status: 'Pending'
  }).catch((dbError) => {
    console.error(dbError.message);
  });

  if (!opportunity) return undefined;

  // Keep the denormalized list on the user in sync with the new opportunity.
  if (opportunity.createdBy) {
    await User.updateOne(
      { _id: opportunity.createdBy },
      { $addToSet: { createdOpportunities: opportunity._id } }
    ).catch((dbError) => console.error(dbError.message));
  }

  return opportunity;
};

// Finds one opportunity by its Mongo id.
/**
 * findOpportunity
 * Objective: Retrieve one opportunity by its MongoDB id for the opportunity detail page.
 * Input: id: string — the hexadecimal MongoDB _id of the requested opportunity.
 * Output: Promise<Opportunity | null | undefined> — the matching document, null when no document has that id, or undefined when the query fails (the error is logged).
 */
export const findOpportunity = async (id) => {
  const opportunityFound = await Opportunity.findById(id)
    .catch((dbError) => console.error(dbError.message));
  return opportunityFound;
};

// Returns every opportunity that matches the filter, sorted by deadline.
/**
 * findOpportunities
 * Objective: Fetch every opportunity matching a supplied MongoDB query and present them in chronological order of application deadline.
 * Input: filter: object — MongoDB query conditions (for example the object produced by buildOpportunityFilter); defaults to {} so all opportunities are returned when no filter is given.
 * Output: Promise<Opportunity[]> — matching documents sorted by deadline ascending (soonest first), or undefined if the query fails (the error is logged).
 */
export const findOpportunities = async (filter = {}) => {
  return await Opportunity.find(filter)
    .sort({ deadline: 1 })
    .catch((dbError) => console.error(dbError.message));
};

// Returns the 3 verified opportunities with the most total votes.
// The pipeline keeps verified opportunities, calculates totalVotes as
// validVotes + invalidVotes, sorts by that value and limits the result to 3.
/**
 * findFeaturedOpportunities
 * Objective: Supply the featured section with the three verified opportunities that received the most community votes, using trustScore as a tie-breaker.
 * Input: none — the aggregation pipeline is fixed and always starts from documents whose status is "Verified".
 * Output: Promise<Array<Opportunity & { totalVotes: number }>> — at most three documents with a computed totalVotes field equal to validVotes plus invalidVotes (missing counts treated as 0), sorted by totalVotes then trustScore descending; undefined if the aggregation fails (the error is logged).
 */
export const findFeaturedOpportunities = async () => {
  return await Opportunity.aggregate([
    { $match: { status: 'Verified' } },
    {
      $addFields: {
        totalVotes: {
          $add: [{ $ifNull: ['$validVotes', 0] }, { $ifNull: ['$invalidVotes', 0] }]
        }
      }
    },
    { $sort: { totalVotes: -1, trustScore: -1 } },
    { $limit: 3 }
  ]).catch((dbError) => console.error(dbError.message));
};

// Builds the Mongo filter used by Explore from the normalized query filters.
/**
 * buildOpportunityFilter
 * Objective: Translate the normalized Explore form state into a MongoDB query that only shows verified opportunities and applies the selected areas, grade levels, types, and case-insensitive text search.
 * Input: filters: object — area: string[] (subject areas), level: string[] (grade levels), type: string[] (opportunity categories), and q: string (free-text search term); empty arrays and an empty/absent q add no condition.
 * Output: object — a MongoDB filter with status "Verified", optional $in conditions on area/gradeLevels/type, and an optional $or across title and description using a regex whose special characters are escaped; passed to findOpportunities.
 */
export const buildOpportunityFilter = (filters) => {
  const filter = {};
  // Explore only shows verified opportunities.
  filter.status = 'Verified';

  // Each selected checkbox matches any of its values.
  if (filters.area.length) filter.area = { $in: filters.area };
  if (filters.level.length) filter.gradeLevels = { $in: filters.level };
  if (filters.type.length) filter.type = { $in: filters.type };

  // Text search in title or description.
  if (filters.q) {
    // Escape regex characters so a search like "C++" does not break.
    const safe = filters.q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(safe, "i");
    filter.$or = [{ title: regex }, { description: regex }];
  }

  return filter;
};
