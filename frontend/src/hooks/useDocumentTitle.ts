/**
 * FILE: useDocumentTitle.ts
 * PURPOSE: Provides a small hook that keeps the browser tab title in sync with the active page. It replaces the per-view <title> tags of the original EJS templates in the single-page React app, where one HTML document is reused across route changes. The hook only writes document.title and has no network or state dependencies.
 * CONTEXT: reusable React hook for document metadata
 */
import { useEffect } from "react";

// Each EJS view set its own <title>. React keeps a single document, so the
// active page updates it instead.
/**
 * useDocumentTitle
 * Objective: Sets the browser document title to the supplied text whenever it changes.
 * Input: title — string, the title to display for the current page.
 * Output: void; the hook performs a side effect in an effect and returns nothing.
 * Data flow: Writes document.title inside useEffect, re-running only when the title argument changes.
 */
export function useDocumentTitle(title: string): void {
  useEffect(() => {
    document.title = title;
  }, [title]);
}
