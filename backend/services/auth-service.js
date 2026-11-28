/**
 * FILE: auth-service.js
 * PURPOSE: Implements session-based authentication logic: it normalizes emails, hides the password hash behind a public user projection, validates and hashes registration data with bcrypt, verifies login credentials, and sanitizes redirect targets so they cannot point to another site. Expected validation and duplicate-email cases are returned as readable error strings instead of being thrown.
 * CONTEXT: This is the backend service layer for the session authentication flow. It is called by the session auth routes (src/routes/authRoutes.js), depends on the User model and the bcryptjs library, and returns data that the caller stores in express-session.
 */

import bcrypt from "bcryptjs";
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
 * Objective: Build a safe representation of a user that can be returned to clients or kept in a session without exposing the stored password hash.
 * Input: user: User document — a Mongoose User document (or an equivalent lean object) with _id, name, and email.
 * Output: Object — { id: string, name: string, email: string }, where id is the stringified MongoDB _id.
 */
const publicUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email
});

// Only allows internal paths, so the redirect cannot point to another site.
/**
 * safeRedirect
 * Objective: Prevent open redirects by accepting only internal paths and replacing anything external or malformed with a known safe page.
 * Input: target: string | null | undefined — the redirect path requested by the client; fallback: string — path used when target is unsafe or missing, defaulting to "/myProfile".
 * Output: string — the original target when it starts with exactly one "/" (so protocol-relative "//example.com" is rejected), otherwise the fallback path.
 */
export const safeRedirect = (target, fallback = "/myProfile") => {
  if (!target || !target.startsWith("/") || target.startsWith("//")) {
    return fallback;
  }
  return target;
};

// Validates the data, hashes the password and creates the account.
// Returns { user } on success or { error } with a readable message.
/**
 * registerUser
 * Objective: Validate registration details, reject duplicate email addresses, hash the password with bcrypt (cost 10), and create a new account with zero votes cast for the session-based auth flow.
 * Input: data object — name: string (display name, trimmed); email: string (normalized to lowercase and trimmed before the lookup); password: string (plaintext, at least 6 characters).
 * Output: Promise<{ user: { id: string, name: string, email: string } } | { error: string }> — public user data on success or a readable validation/duplicate-email error; duplicate keys reported by MongoDB as code 11000 are also converted to an error, while unexpected database errors are rethrown.
 */
export const registerUser = async ({ name, email, password }) => {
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
    return { user: publicUser(created) };
  } catch (err) {
    if (err && err.code === 11000) {
      return { error: "That email is already registered." };
    }
    throw err;
  }
};

// Returns the public data of the user when the credentials are valid.
/**
 * loginUser
 * Objective: Authenticate a user for the session flow by comparing the submitted plaintext password against the stored bcrypt hash and returning only public profile data.
 * Input: email: string — address to normalize and look up; password: string — plaintext password to verify against user.passwordHash.
 * Output: Promise<{ id: string, name: string, email: string } | null> — public user data when the fields are present, the user exists, and the password matches; null when any of those checks fails.
 */
export const loginUser = async (email, password) => {
  const cleanEmail = normalizeEmail(email);
  if (!cleanEmail || !password) return null;

  const user = await User.findOne({ email: cleanEmail });
  if (!user) return null;

  const matches = await bcrypt.compare(password, user.passwordHash);
  if (!matches) return null;

  return publicUser(user);
};
