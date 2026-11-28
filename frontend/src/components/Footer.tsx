/**
 * FILE: Footer.tsx
 * PURPOSE: Provides the small contact block that the original EJS views rendered at the bottom of content pages. It contains the horizontal rule and the two contact lines with the support email address. The component is purely presentational and contains no data fetching or state.
 * CONTEXT: shared UI component used in page layouts
 */
// Contact block shown at the bottom of the content pages in the original views.
/**
 * Footer
 * Objective: Renders the shared contact footer with a separator and the project contact email.
 * Input: none
 * Output: JSX.Element with a <hr /> and two contact paragraphs.
 * Data flow: None; the markup is static and reads no props, context, state, or API data.
 */
export default function Footer() {
  return (
    <>
      <hr />
      <p className="contact-info ">Contact us</p>
      <p className="contact-info">0281558@up.edu.mx</p>
    </>
  );
}
