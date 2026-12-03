/**
 * FILE: Opportunity.js
 * PURPOSE: Defines the Mongoose model and shared constant lists for educational opportunities such as scholarships, 
   competitions, internships, and courses. The constants enumerate the allowed opportunity types, subject areas, 
   grade levels, and verification statuses used by validation and by the Explore filters. The model stores the data 
   shown on cards and detail pages, verification counters, and a reference to the creator.
 * CONTEXT: This file is part of the backend data/model layer. It is imported by opportunity-service.js, 
   vote-service.js, and user-service.js, and its exported constants are reused by route modules to validate or 
   normalize incoming filter queries.
 */

import mongoose from "mongoose";

// Types of educational opportunities accepted by the schema.
export const OPPORTUNITY_TYPES = [
  'Scholarships & Financial Aid',
  'Competitions & Contests',
  'Internships & Work Experiences',
  'Research Programs',
  'Conferences & Workshops',
  'Summer Programs & Camps',
  'Exchange & Study Abroad',
  'Courses & Certifications'
];

// Subject areas used by the Explore filter.
export const OPPORTUNITY_AREAS = [
  'Mathematics',
  'Computer Science',
  'Arts & Design',
  'Engineering'
];

// Grade levels used by the Explore filter.
export const OPPORTUNITY_GRADE_LEVELS = [
  'Middle School',
  'High School',
  'Undergraduate',
  "Postgraduate / Master's",
  'Doctorate / PhD',
  'Open to all levels'
];

// Verification status of an opportunity.
export const OPPORTUNITY_STATUSES = ['Pending', 'Verified', 'Rejected'];

// MongoDB schema for an opportunity. Mongoose validates these fields on save.
/**
 * OpportunitySchema
 * Fields: title (required, unique, trimmed, max 200), type (required, enum OPPORTUNITY_TYPES), area (array of 
   OPPORTUNITY_AREAS values), gradeLevels (array of OPPORTUNITY_GRADE_LEVELS values), imageUrl (trimmed string), 
   description (required, trimmed, max 5000), deadline (Date), location (trimmed, max 200), url (trimmed, max 
   2000), tags (array of strings), status (enum OPPORTUNITY_STATUSES), trustScore (0-100), validVotes (min 0), 
   invalidVotes (min 0), and createdBy (ObjectId ref "User").
 * Validators: required, enum, maxlength, and min rules are enforced by Mongoose on save; trim normalizes strings, 
   unique on title creates an index, and area, gradeLevels, and tags default to undefined rather than an empty array.
 * Indexes: a non-unique ascending index on createdBy speeds up counts and lookups by creator, while the title 
   field definition adds its own unique index.
 * Hooks and virtuals: none are defined here; the timestamps option adds createdAt and updatedAt automatically.
 */
const OpportunitySchema = new mongoose.Schema(
  {
    // Basic information shown on the cards and the detail page.
    title: { type: String, required: true, unique: true, trim: true, maxlength: 200 },
    type: { type: String, required: true, enum: OPPORTUNITY_TYPES, trim: true },
    area: { type: [String], enum: OPPORTUNITY_AREAS, default: undefined },
    gradeLevels: { type: [String], enum: OPPORTUNITY_GRADE_LEVELS, default: undefined },
    imageUrl: { type: String, trim: true },
    description: { type: String, required: true, trim: true, maxlength: 5000 },
    deadline: { type: Date },
    location: { type: String, trim: true, maxlength: 200 },
    url: { type: String, trim: true, maxlength: 2000 },
    tags: { type: [String], default: undefined },
    // Verification data updated by the voting system.
    status: { type: String, enum: OPPORTUNITY_STATUSES },
    trustScore: { type: Number, min: 0, max: 100 },
    validVotes: { type: Number, min: 0 },
    invalidVotes: { type: Number, min: 0 },
    // User who created the opportunity.
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  { timestamps: true }
);

// Speeds up the queries that count opportunities by creator.
OpportunitySchema.index({ createdBy: 1 });

export const Opportunity = mongoose.model('Opportunity', OpportunitySchema);
