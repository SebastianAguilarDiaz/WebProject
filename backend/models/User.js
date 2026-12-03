/**
 * FILE: User.js
 * PURPOSE: Defines the Mongoose model that stores registered users for both session-based and JWT authentication. 
   It keeps the display name, normalized email, bcrypt password hash, the number of verification votes cast, and 
   a denormalized list of opportunities created by the user. The schema enforces constraints such as unique emails 
   and length/minimum-value limits.
 * CONTEXT: This file belongs to the backend data/model layer. It is used by auth-service.js, auth-jwt-service.js, 
   user-service.js, opportunity-service.js, and vote-service.js; the services read and update these documents 
   while Opportunity and Vote records reference User ids.
 */

import mongoose from "mongoose";

/**
 * UserSchema
 * Fields: name (required, trimmed, max 80), email (required, unique, lowercased, trimmed), passwordHash 
   (required string that stores a bcrypt hash, never a plaintext password), votesCast (number, min 0), and 
   createdOpportunities (array of ObjectIds referencing "Opportunity").
 * Validators: required, maxlength, and min rules are enforced by Mongoose on save; lowercase and trim 
   normalize stored strings, and unique on email creates an index used to reject duplicate registrations.
 * Indexes: only the implicit unique index on email declared through the field definition; no explicit 
   compound indexes are added.
 * Hooks and virtuals: none are defined here; the timestamps option adds createdAt and updatedAt automatically.
 */
const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    passwordHash: { type: String, required: true },
    votesCast: { type: Number, min: 0 },
    createdOpportunities: [
      { type: mongoose.Schema.Types.ObjectId, ref: "Opportunity" }
    ]
  },
  { timestamps: true }
);

export const User = mongoose.model("User", UserSchema);
