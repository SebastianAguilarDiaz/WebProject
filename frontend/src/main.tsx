/**
 * FILE: main.tsx
 * PURPOSE: This is the browser entry point of the React application. It finds the DOM element with id "root", creates a React root there, and renders the App component wrapped in React.StrictMode and BrowserRouter. BrowserRouter gives every page access to client-side URL routing, while StrictMode enables development-only checks without changing production behavior.
 * CONTEXT: React entry point; it is the script loaded by the HTML shell and the outermost provider of the whole component tree, ahead of App and its route table.
 */

import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";

/**
 * React root mount
 * Objective: Boot the single-page application by attaching the React tree to the HTML shell's #root element.
 * Input: none — it reads document.getElementById("root") and renders <App /> inside <React.StrictMode> and <BrowserRouter>
 * Output: side effect — React takes ownership of the #root element and renders the application
 * Data flow: no API calls happen here; BrowserRouter supplies location data to the routes in App, and the individual page components perform their own requests
 */
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
