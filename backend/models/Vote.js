/**
 * FILE: Vote.js
 * PURPOSE: Defines the Mongoose model for a single community verification vote linking one user to one opportunity.
   Each document records whether the voter judged the opportunity "valid" or "invalid", and the unique index 
   guarantees that a user can only vote once per opportunity. The verification service uses these documents to 
   maintain vote counters and trust scores.
 * CONTEXT: This file is part of the backend data/model layer. It is imported by user-service.js and 
   vote-service.js: the former reads a user's existing votes, while the latter creates, updates, and deletes votes 
   during castVote and cascade cleanup.
 */

import mongoose from "mongoose";

/**
 * VoteSchema
 * Fields: user (required ObjectId ref "User"), opportunity (required ObjectId ref "Opportunity"), and value 
   (required string restricted by enum to "valid" or "invalid").
 * Validators: Mongoose enforces the required references and the value enum when a vote is saved.
 * Indexes: a compound unique index on { user: 1, opportunity: 1 } prevents the same user from voting twice on 
   the same opportunity; the timestamps option adds createdAt and updatedAt.
 * Hooks and virtuals: none are defined here.
 */
const VoteSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    opportunity: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Opportunity",
      required: true
    },
    value: {
      type: String,
      enum: ["valid", "invalid"],
      required: true
    }
  },
  { timestamps: true }
);

VoteSchema.index({ user: 1, opportunity: 1 }, { unique: true });

export const Vote = mongoose.model("Vote", VoteSchema);
