import { Link } from "react-router-dom";
import { teamMembers } from "../data/teamMembers.js";

// The card shows the first sentence of each member's own introduction (no new text is written).
function shortSummary(introduction) {
  if (!introduction) {
    return "";
  }
  const firstSentence = introduction.match(/^.*?[.!?](\s|$)/);
  return (firstSentence ? firstSentence[0] : introduction).trim();
}

export default function AboutPage() {
  return (
    <>
      <section className="about-hero">
        <div className="page-container about-hero__inner">
          <p className="eyebrow">ScholarSphere</p>
          <h1>About Us</h1>
          <p>
            ScholarSphere is a B.Tech CSE academic project: a digital knowledge platform and content
            access management system built by a team of three students.
          </p>
          <Link className="text-link" to="/platform">
            Read about our mission and the platform →
          </Link>
        </div>
      </section>

      <section className="team-section page-container" id="team" aria-labelledby="team-title">
        <div className="team-heading">
          <div>
            <p className="eyebrow">Project team</p>
            <h2 id="team-title">Our Team</h2>
          </div>
          <p>Select a team member to view their profile.</p>
        </div>
        <div className="team-grid">
          {teamMembers.map((member, index) => (
            <article className="team-card" key={member.studentId}>
              <div className={`team-card__portrait team-card__portrait--${member.color}`}>
                <span className="team-card__index">{String(index + 1).padStart(2, "0")}</span>
                <span className="team-card__initials" aria-hidden="true">{member.initials}</span>
                <span className="team-card__orbit" aria-hidden="true" />
              </div>
              <div className="team-card__details">
                <p className="team-card__role">{member.role}</p>
                <h3>{member.name}</h3>
                <p className="team-card__id">
                  <span>Student ID</span>
                  <span>{member.studentId}</span>
                </p>
                {member.introduction && (
                  <p className="team-card__summary">{shortSummary(member.introduction)}</p>
                )}
                <Link
                  className="button button--primary team-card__profile-link"
                  to={`/about/team/${member.slug}`}
                  aria-label={`View profile for ${member.name}`}
                >
                  View Profile <span aria-hidden="true">→</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
