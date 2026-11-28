/**
 * FILE: vite.config.ts
 * PURPOSE: Configures the Vite development server and build for the React frontend. It registers the React plugin for JSX and fast refresh support, serves the app on port 5173, and forwards every /api request to the backend at http://localhost:3000 with changeOrigin enabled so browser calls work during development. No build-specific overrides are declared, so Vite's default production build behavior applies.
 * CONTEXT: Vite build/dev config consumed by the dev server and production bundler from the frontend project root, not part of the React component tree.
 */

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/**
 * defineConfig
 * Objective: Produce the configuration Vite uses to serve and bundle the frontend.
 * Input: Vite mode/environment variables and the config object
 * Output: Vite configuration object — plugin list, dev server port, /api proxy target, build behavior
 * Data flow: no application API calls are made here; at runtime the /api proxy forwards browser requests to http://localhost:3000, and the bundled build uses Vite defaults because no build section is configured
 */
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true
      }
    }
  }
});
