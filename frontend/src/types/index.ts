/**
 * FILE: index.ts
 * PURPOSE: Defines the TypeScript shapes of the JSON data exchanged with the backend and consumed by the React pages. The interfaces mirror the objects the original EJS views received, including API-specific variants such as RawUser with "_id" versus the normalized User with "id". Grouping them here gives pages, the auth context, and shared components one consistent vocabulary for API responses and form results.
 * CONTEXT: type definitions shared across the frontend
 */
// Shapes returned by the JSON API. They mirror the data the EJS views received.

/**
 * Badge
 * Objective: Describes one earned badge displayed in the rank progress grid.
 * Input: fields — key: stable identifier used as the React list key; label: human-readable badge name; image: URL of the badge image.
 * Output: TypeScript interface used by RankProgress and nested inside Stats.
 */
export interface Badge {
  key: string;
  label: string;
  image: string;
}

/**
 * User
 * Objective: Describes the normalized signed-in user shape used throughout the frontend.
 * Input: fields — id: identifier normalized from either id or _id; name: display name; email: account email; votesCast: optional count of votes the user has cast.
 * Output: TypeScript interface returned by normalizeUser and stored in AuthContext.
 */
export interface User {
  id: string;
  name: string;
  email: string;
  votesCast?: number;
}

// getUserById returns a Mongoose lean document, so its identifier is _id.
// login/register use the publicUser helper and return id instead.
/**
 * RawUser
 * Objective: Describes a user object exactly as returned by the API, which may use either identifier field.
 * Input: fields — id: identifier from the publicUser helper; _id: identifier from a Mongoose lean document; name: display name; email: account email; votesCast: optional vote count.
 * Output: TypeScript interface used by AuthMe, AuthResult, ProfileData, UpdateNameResult, and the normalizeUser input.
 */
export interface RawUser {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  votesCast?: number;
}

/**
 * AuthMe
 * Objective: Describes the response of GET /auth/me, which reports whether a session exists and which user it belongs to.
 * Input: fields — authenticated: boolean session flag; user: RawUser or null when there is no session.
 * Output: TypeScript interface used as the generic type of apiGet in AuthContext's initial load and refresh.
 */
export interface AuthMe {
  authenticated: boolean;
  user: RawUser | null;
}

/**
 * AuthResult
 * Objective: Describes the response returned after a successful login or registration.
 * Input: fields — outcome: server status string; user: the authenticated RawUser; redirectTo: destination path supplied by the backend.
 * Output: TypeScript interface used as the generic type of apiPost in AuthContext and as the return type of its login/register actions.
 */
export interface AuthResult {
  outcome: string;
  user: RawUser;
  redirectTo: string;
}

/**
 * Stats
 * Objective: Describes the aggregated voting and rank statistics shown on verification and profile pages.
 * Input: fields — shared and verified counts; trustScore and rank; currentRank and squaresFilled for progress; validVotes and invalidVotes totals; badges: array of Badge objects.
 * Output: TypeScript interface nested inside VerifyData and ProfileData and passed to RankProgress.
 */
export interface Stats {
  shared: number;
  verified: number;
  trustScore: number;
  votesCast: number;
  rank: number;
  currentRank: number;
  validVotes: number;
  invalidVotes: number;
  squaresFilled: number;
  badges: Badge[];
}

/**
 * Opportunity
 * Objective: Describes a scholarship or opportunity item as returned by list-type API endpoints.
 * Input: fields — _id: database identifier; title: display title; optional type, area, gradeLevels, imageUrl, description, deadline, location, url, tags, trustScore, status, validVotes, and invalidVotes.
 * Output: TypeScript interface nested inside HomeData, ExploreData, VerifyData, ProfileData, and CreateOpportunityResult.
 */
export interface Opportunity {
  _id: string;
  title: string;
  type?: string;
  area?: string[] | string;
  gradeLevels?: string[] | string;
  imageUrl?: string;
  description?: string;
  deadline?: string;
  location?: string;
  url?: string;
  tags?: string[] | string;
  trustScore?: number;
  status?: string;
  validVotes?: number;
  invalidVotes?: number;
}

/**
 * OpportunityDetail
 * Objective: Describes the richer, view-ready opportunity object returned for a single opportunity page.
 * Input: fields — id, title, type, area, gradeLevels, image, description, deadline (optional), deadlineRaw (string or null), location (optional), url (optional), tags, trustScore, and myVote (the current user's vote or null).
 * Output: TypeScript interface used as the generic type of apiGet in OpportunityPage.
 */
export interface OpportunityDetail {
  id: string;
  title: string;
  type: string;
  area: string[] | string;
  gradeLevels: string[] | string;
  image: string;
  description: string;
  deadline?: string;
  deadlineRaw: string | null;
  location?: string;
  url?: string;
  tags: string[] | string;
  trustScore: number;
  myVote: string | null;
}

/**
 * HomeData
 * Objective: Describes the payload of the home page endpoint.
 * Input: fields — featuredOpportunities: Opportunity[] highlighted on the landing page.
 * Output: TypeScript interface used as the generic type of apiGet in HomePage.
 */
export interface HomeData {
  featuredOpportunities: Opportunity[];
}

/**
 * ExploreFilters
 * Objective: Describes the current search and filter selection on the explore page.
 * Input: fields — q: free-text query; area, level, and type: arrays of selected filter values.
 * Output: TypeScript interface used by ExplorePage's filter state and nested inside ExploreData as "selected".
 */
export interface ExploreFilters {
  q: string;
  area: string[];
  level: string[];
  type: string[];
}

/**
 * ExploreData
 * Objective: Describes the explore page payload, combining results with the filter options and current selection.
 * Input: fields — opportunities: matching Opportunity[]; OPPORTUNITY_AREAS, OPPORTUNITY_GRADE_LEVELS, OPPORTUNITY_TYPES: available option strings; selected: the active ExploreFilters.
 * Output: TypeScript interface used as the generic type of apiGet in ExplorePage.
 */
export interface ExploreData {
  opportunities: Opportunity[];
  OPPORTUNITY_AREAS: string[];
  OPPORTUNITY_GRADE_LEVELS: string[];
  OPPORTUNITY_TYPES: string[];
  selected: ExploreFilters;
}

/**
 * LeaderboardEntry
 * Objective: Describes one row of the contributor leaderboard shown on the verification page.
 * Input: fields — _id: user identifier; name: display name; votesCast: number of votes cast.
 * Output: TypeScript interface nested inside VerifyData as "leaderboard".
 */
export interface LeaderboardEntry {
  _id: string;
  name: string;
  votesCast: number;
}

/**
 * VerifyData
 * Objective: Describes the verification page payload combining pending items, the user's votes, statistics, and rankings.
 * Input: fields — pendingOpportunities: Opportunity[] awaiting review; myVotes: map of opportunity id to vote string; stats: Stats or null; leaderboard: LeaderboardEntry[].
 * Output: TypeScript interface used as the generic type of apiGet in VerifyPage.
 */
export interface VerifyData {
  pendingOpportunities: Opportunity[];
  myVotes: Record<string, string>;
  stats: Stats | null;
  leaderboard: LeaderboardEntry[];
}

/**
 * ProfileData
 * Objective: Describes the my-profile page payload with the user, their statistics, and the opportunities they shared.
 * Input: fields — user: RawUser; stats: Stats; sharedOpportunities: Opportunity[].
 * Output: TypeScript interface used as the generic type of apiGet in MyProfilePage.
 */
export interface ProfileData {
  user: RawUser;
  stats: Stats;
  sharedOpportunities: Opportunity[];
}

/**
 * CreateOpportunityResult
 * Objective: Describes the backend response after submitting a new opportunity through the contribute form.
 * Input: fields — outcome: status string; opportunity: the created Opportunity; redirectTo: destination path from the server.
 * Output: TypeScript interface used as the generic type of apiPost in ContributePage.
 */
export interface CreateOpportunityResult {
  outcome: string;
  opportunity: Opportunity;
  redirectTo: string;
}

/**
 * VoteResult
 * Objective: Describes the backend response after casting or removing a verification vote.
 * Input: fields — outcome: "saved" or "deleted"; statusBefore: optional previous vote status; trustScore: optional number or null; validVotes and invalidVotes: optional updated totals; redirectTo: destination path.
 * Output: TypeScript interface used as the generic type of apiPost in VerifyPage and OpportunityPage.
 */
export interface VoteResult {
  outcome: "saved" | "deleted";
  statusBefore?: string;
  trustScore?: number | null;
  validVotes?: number;
  invalidVotes?: number;
  redirectTo: string;
}

/**
 * UpdateNameResult
 * Objective: Describes the backend response after changing the current user's display name.
 * Input: fields — outcome: status string; user: the updated RawUser.
 * Output: TypeScript interface used as the generic type of apiPatch in MyProfilePage.
 */
export interface UpdateNameResult {
  outcome: string;
  user: RawUser;
}

/**
 * VoteValue
 * Objective: Defines the two values accepted by the voting API and the vote buttons.
 * Input: fields — not applicable; this is a union of the string literals "valid" and "invalid".
 * Output: TypeScript type alias used by VoteButtons, VerifyPage, and OpportunityPage.
 */
export type VoteValue = "valid" | "invalid";
