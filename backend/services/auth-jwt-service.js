/**
 * FILE: auth-jwt-service.js
 * PURPOSE: Implements the legacy JWT authentication flow, mirroring the session service but issuing a signed token instead of keeping a server-side session. It normalizes emails, hashes and verifies passwords with bcrypt, creates one-day JWTs carrying the user id, and returns a public user projection that includes the vote counter.
 * CONTEXT: This file sits in the backend service layer and is consumed by the legacy JWT routes (src/routes/authJwtRoutes.js) mounted at /api/auth-jwt. It uses the User model, bcryptjs, jsonwebtoken, and the JWT_SECRET environment variable; the React frontend does not use this flow.
 */

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";

/**
 * normalizeEmail
 * Objective: Normalize user-supplied email addresses so that lookups and duplicate checks are insensitive to surrounding spaces and letter casing.
 * Input: email: string | null | undefined — the raw email value received from a request body or query.
 * Output: string — the value coerced to text, trimmed and lowercased, or an empty string when the input is missing or falsy.
 */
const normalizeEmail = (email) => String(email || "").trim().toLowerCase();

/**
 * publicUser
 * Objective: Build a safe representation of a user for JWT API responses, including the vote counter but never the password hash.
 * Input: user: User document — a Mongoose User document or lean object with _id, name, email, and votesCast.
 * Output: Object — { id: string, name: string, email: string, votesCast: number }, with votesCast defaulting to 0 when the field is absent.
 */
const publicUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  votesCast: user.votesCast || 0
});

/**
 * generateToken
 * Objective: Issue the signed JWT that the legacy JWT flow returns instead of a server-side session, so the client can identify the user on later requests.
 * Input: user: User document — the newly registered or successfully authenticated user whose _id becomes the token's "sub" claim.
 * Output: string — a JSON Web Token signed with process.env.JWT_SECRET and configured to expire after one day ("1d").
 */
const generateToken = (user) => {
  return jwt.sign(
    { sub: user._id.toString() },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );
};

/**
 * registerJwt
 * Objective: Validate registration details, reject duplicate emails, hash the password with bcrypt (cost 10), create the user with zero votes cast, and immediately return a signed JWT for the legacy JWT flow.
 * Input: data object — name: string (display name, trimmed); email: string (normalized before the lookup); password: string (plaintext, at least 6 characters).
 * Output: Promise<{ token: string, user: Object } | { error: string }> — the one-day JWT plus public user data on success, or a readable validation/duplicate-email error; MongoDB duplicate-key errors (code 11000) are converted to an error and other database errors are rethrown.
 */
export const registerJwt = async ({ name, email, password }) => {
  const cleanName = String(name || "").trim();
  const cleanEmail = normalizeEmail(email);

  if (!cleanName) return { error: "Please enter your name." };
  if (!cleanEmail) return { error: "Please enter your email." };
  if (!password || password.length < 6) {
    return { error: "The password must have at least 6 characters." };
  }

  const existing = await User.findOne({ email: cleanEmail });
  if (existing) return { error: "That email is already registered." };

  const passwordHash = await bcrypt.hash(password, 10);

  try {
    const created = await User.create({
      name: cleanName,
      email: cleanEmail,
      passwordHash,
      votesCast: 0
    });

    const token = generateToken(created);
    return { token, user: publicUser(created) };
  } catch (err) {
    if (err && err.code === 11000) {
      return { error: "That email is already registered." };
    }
    throw err;
  }
};

/**
 * loginJwt
 * Objective: Authenticate a user for the legacy JWT flow and return both a signed token and public profile data when the credentials are correct.
 * Input: data object — email: string (normalized before the lookup); password: string (plaintext compared with the stored bcrypt hash).
 * Output: Promise<{ token: string, user: Object } | { error: string }> — the one-day JWT plus public user data on success, or the generic error "Incorrect email or password." when input is missing, the user is unknown, or the password does not match.
 */
export const loginJwt = async ({ email, password }) => {
  const cleanEmail = normalizeEmail(email);
  if (!cleanEmail || !password) return { error: "Incorrect email or password." };

  const user = await User.findOne({ email: cleanEmail });
  if (!user) return { error: "Incorrect email or password." };

  const matches = await bcrypt.compare(password, user.passwordHash);
  if (!matches) return { error: "Incorrect email or password." };

  const token = generateToken(user);
  return { token, user: publicUser(user) };
};

/**
 * getMeJwt
 * Objective: Resolve the current user from the id carried in a JWT and return a safe projection for the legacy "me" endpoint.
 * Input: userId: string | ObjectId — the user id extracted from the token's "sub" claim by the route middleware.
 * Output: Promise<{ id: string, name: string, email: string, votesCast: number } | null> — the lean user's public data, or null when no user with that id exists.
 */
export const getMeJwt = async (userId) => {
  const user = await User.findById(userId).select("name email votesCast").lean();
  if (!user) return null;
  return publicUser(user);
};
