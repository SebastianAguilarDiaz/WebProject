// Shapes returned by the JSON API. They mirror the data the EJS views received.

export interface Badge {
  key: string;
  label: string;
  image: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  votesCast?: number;
}

// getUserById returns a Mongoose lean document, so its identifier is _id.
// login/register use the publicUser helper and return id instead.
export interface RawUser {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  votesCast?: number;
}

export interface AuthMe {
  authenticated: boolean;
  user: RawUser | null;
}

export interface AuthResult {
  outcome: string;
  user: RawUser;
  redirectTo: string;
}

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

export interface HomeData {
  featuredOpportunities: Opportunity[];
}

export interface ExploreFilters {
  q: string;
  area: string[];
  level: string[];
  type: string[];
}

export interface ExploreData {
  opportunities: Opportunity[];
  OPPORTUNITY_AREAS: string[];
  OPPORTUNITY_GRADE_LEVELS: string[];
  OPPORTUNITY_TYPES: string[];
  selected: ExploreFilters;
}

export interface LeaderboardEntry {
  _id: string;
  name: string;
  votesCast: number;
}

export interface VerifyData {
  pendingOpportunities: Opportunity[];
  myVotes: Record<string, string>;
  stats: Stats | null;
  leaderboard: LeaderboardEntry[];
}

export interface ProfileData {
  user: RawUser;
  stats: Stats;
  sharedOpportunities: Opportunity[];
}

export interface CreateOpportunityResult {
  outcome: string;
  opportunity: Opportunity;
  redirectTo: string;
}

export interface VoteResult {
  outcome: "saved" | "deleted";
  statusBefore?: string;
  trustScore?: number | null;
  validVotes?: number;
  invalidVotes?: number;
  redirectTo: string;
}

export interface UpdateNameResult {
  outcome: string;
  user: RawUser;
}

export type VoteValue = "valid" | "invalid";
