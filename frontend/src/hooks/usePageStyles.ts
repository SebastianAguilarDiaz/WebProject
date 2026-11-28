import { useEffect } from "react";

// The original views loaded one page-specific stylesheet each. Those files
// define conflicting global rules (for example .title-container and h1), so
// the React app keeps navigationBar.css global and swaps the other stylesheets
// on route changes instead of loading all of them at once.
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
