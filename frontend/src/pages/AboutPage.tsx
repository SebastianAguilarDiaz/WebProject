/**
 * FILE: AboutPage.tsx
 * PURPOSE: Renders the static "About Us" page describing Scholar Find's mission and vision. It sets the document title and the aboutUs stylesheet, shows the purpose statement and a three-step "How We Work" section, an SDG alignment panel with two images, and a team list built from the local team array with each member's photo and email. All content is hard-coded in the file, so no API request or form is involved.
 * CONTEXT: Page component rendered by the "/about" route under MainLayout in App.tsx.
 */

import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { usePageStyles } from "../hooks/usePageStyles";

const team = [
  {
    image: "/images/Mau.png",
    name: "Mauricio Figueroa",
    email: "0281558@up.edu.mx"
  },
  {
    image: "/images/Sebas.png",
    name: "Sebastian Aguilar",
    email: "0280737@up.edu.mx"
  },
  {
    image: "/images/Grace.png",
    name: "Grace Valencia",
    email: "0282175@up.edu.mx"
  }
];

/**
 * AboutPage
 * Objective: Explain what the project stands for and who built it.
 * Input: none — it takes no props and uses only the module-level team array plus the document-title and page-style hooks
 * Output: JSX.Element — mission and vision text, three "how we work" cards, SDG images, and one card per team member
 * Data flow: no API endpoints are called and no fetched data is stored; the team cards come directly from the local team constant
 */
export default function AboutPage() {
  useDocumentTitle("Scholar Find - About");
  usePageStyles("aboutUs.css");

  return (
    <div className="container">
      <div className="title-container">
        <h1>ABOUT US: OUR MISSION AND VISION</h1>
      </div>

      <div className="row">
        {/* left space */}
        <div className="col-0 col-lg-1"></div>

        {/* left column */}
        <div className="col-12 col-lg-7 left-column">
          <h2>OUR PURPOSE</h2>
          <div className="card shadow">
            <div className="card-body d-flex flex-column">
              <p className="card-text">
                To democratize access to educational opportunities and bridge community access to
                educational, teaching and research fellowships.
              </p>
              <p>To bridge the future knowledge gaps to below academic and educational opportunities.</p>
            </div>
          </div>

          <h2>HOW WE WORK</h2>
          <div className="row">
            <div className="col-12 col-lg-4">
              <h3>1) COMMUNITY POWERED</h3>
              <img className="how-we-work-img" src="/images/people.jpg" alt="Peolpe" />
              <p className="how-we-work-texts">Crowdsourced submissions</p>
            </div>
            <div className="col-12 col-lg-4">
              <h3>2) VEREFICATION PROCESS</h3>
              <img
                className="how-we-work-img"
                src="/images/verificationProcess.png"
                alt="verefication"
              />
              <p className="how-we-work-texts">Verify accuracy</p>
            </div>
            <div className="col-12 col-lg-4">
              <h3>3) BUILDING TRUST</h3>
              <img className="how-we-work-img" src="/images/userStats.png" alt="stats" />
              <p className="how-we-work-texts">User and review comunity moderation</p>
            </div>
          </div>
        </div>

        {/* right column */}
        <div className="col-12 col-lg-4">
          <h2>OUR SDG ALIGNMENT</h2>
          <div className="card shadow">
            <div className="card-body d-flex flex-column">
              <div className="row">
                <div className="col-6">
                  <img src="/images/sdg4.png" alt="SDG 4" className="SDG-img" />
                </div>
                <div className="col-6">
                  <img src="/images/sdg10.png" alt="SDG 10" className="SDG-img" />
                </div>
              </div>
            </div>
          </div>

          <h2>MEET THE TEAM</h2>

          {team.map((member) => (
            <div className="card shadow card-margin" key={member.email}>
              <div className="card-body d-flex flex-column">
                <div className="row">
                  <div className="col-3">
                    <img src={member.image} alt={member.name} className="team-img" />
                  </div>
                  <div className="col-9 team-text">
                    <h3>{member.name}</h3>
                    <p>{member.email}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
