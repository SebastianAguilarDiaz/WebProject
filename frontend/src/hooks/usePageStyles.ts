/**
 * FILE: usePageStyles.ts
 * PURPOSE: Manages the page-specific stylesheets that the original EJS views loaded one at a time. Because those files contain conflicting global rules, the React app keeps navigationBar.css global and injects only the requested stylesheets while a route is mounted. It removes the injected <link> elements on cleanup or when the requested file list changes.
 * CONTEXT: reusable React hook for page-specific stylesheet lifecycle
 */
import { useEffect } from "react";

// The original views loaded one page-specific stylesheet each. Those files
// define conflicting global rules (for example .title-container and h1), so
// the React app keeps navigationBar.css global and swaps the other stylesheets
// on route changes instead of loading all of them at once.
/**
 * usePageStyles
 * Objective: Adds one <link rel="stylesheet"> per requested CSS file to document.head and removes those links when the page unmounts or the file list changes.
 * Input: ...files — string[] passed as rest parameters; each name is resolved against /css/ on the site.
 * Output: void; the hook only manages DOM side effects.
 * Data flow: Creates links tagged with data-scholarfind-page-style="true" and keys the effect on files.join("|") so changing the list re-injects the correct styles.
 */
export function usePageStyles(...files: string[]): void {
  const key = files.join("|");

  useEffect(() => {
    const links = files.map((file) => {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = `/css/${file}`;
      link.setAttribute("data-scholarfind-page-style", "true");
      document.head.appendChild(link);
      return link;
    });

    return () => {
      links.forEach((link) => link.remove());
    };
  }, [key]);
}
