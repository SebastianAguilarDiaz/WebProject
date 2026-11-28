/**
 * FILE: vite-env.d.ts
 * PURPOSE: Provides ambient TypeScript declarations for the Vite frontend. It references Vite's client types for assets and import.meta and extends ImportMetaEnv with the optional VITE_API_URL variable that selects the backend origin. No runtime code or functions are defined here.
 * CONTEXT: ambient types
 */

/**
 * Note: This declaration file pulls in Vite client types and declares ImportMetaEnv for VITE_API_URL, so import.meta.env.VITE_API_URL is typed throughout the app; there are no functions to document.
 */
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
