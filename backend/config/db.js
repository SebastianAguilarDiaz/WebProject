/**
 * FILE: db.js
 * PURPOSE: Provides the single database connection helper used when the backend starts. It opens a Mongoose 
   connection to the MongoDB URI supplied by the server, logs the connected host and database name, and 
   terminates the process if the connection fails so the API never runs without a working database.
 * CONTEXT: This module belongs to the backend configuration layer. It is imported and called by server.js 
   during startup and wraps mongoose.connect from the Mongoose library.
 */

import mongoose from 'mongoose';

// Connects to MongoDB with the given URL.
// If the connection fails, the process stops so the app does not run without a database.
/**
 * connectDB
 * Objective: Establish the single Mongoose connection to MongoDB at startup and fail fast with a clear error if 
   the database is unreachable.
 * Input: mongoURL: string — the MongoDB connection URI built by server.js, including credentials and an explicit 
   database name.
 * Output: Promise<void> — resolves with no value once the connection is open and the host/database have been 
   logged; on failure it logs the error and exits the process with code 1 instead of resolving.
 */
export const connectDB = async(mongoURL)=>{
    try{
        const conn= await mongoose.connect(mongoURL);
        console.log(`MongoDB Atlas Connected: ${conn.connection.host} (db: ${conn.connection.name})`);

    }catch(error){
        console.error(`Database Connnection Error: ${error.message}`);
        process.exit(1);
    }
}
