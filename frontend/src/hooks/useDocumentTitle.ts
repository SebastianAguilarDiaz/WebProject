import { useEffect } from "react";

// Each EJS view set its own <title>. React keeps a single document, so the
// active page updates it instead.
export function useDocumentTitle(title: string): void {
  useEffect(() => {
    document.title = title;
  }, [title]);
}
