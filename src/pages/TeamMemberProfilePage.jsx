import { Link, useParams } from "react-router-dom";
import { teamMembers } from "../data/teamMembers.js";

const NOT_PROVIDED = "Not provided";

function ProfileSection({ title, children }) {
  const headingId = `profile-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <section className="team-profile-card" aria-labelledby={headingId}>
      <h2 id={headingId}>{title}</h2>
      {children}
    </section>
  );
}

function ListOrNotProvided({ items, className = "team-profile-list" }) {
  if (!items || items.length === 0) {
    return <p className="team-profile-missing-value">{NOT_PROVIDED}</p>;
  }
  return (
    <ul className={className}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export default function TeamMemberProfilePage() {
  const { memberSlug } = useParams();
  const member = teamMembers.find(({ slug }) => slug === memberSlug);

  if (!member) {
    return (
      <section className="not-found page-container" aria-labelledby="profile-missing-title">
        <p className="eyebrow">Team profile</p>
        <h1 id="profile-missing-title">Profile not found.</h1>
        <p className="body-copy">This team profile is unavailable.</p>
        <Link className="button button--primary" to="/about">Back to About Us</Link>
      </section>
    );
  }

  return (
    <>
      <section className="team-profile-hero">
        <div className="page-container">
          <Link className="button button--outline-light team-profile-back" to="/about">
            <span aria-hidden="true">←</span> Back to About Us
          </Link>
          <div className="team-profile-identity">
            <div className={`team-profile-portrait team-profile-portrait--${member.color}`} aria-hidden="true">
              {member.initials}
            </div>
            <div>
              <p className="eyebrow">ScholarSphere project team</p>
              <h1>{member.name}</h1>
              <p className="team-profile-role">{member.role}</p>
              <p className="team-profile-id">
                <span>Student ID</span>
                <span>{member.studentId}</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="team-profile-content page-container">
        <div className="team-profile-grid">
          <ProfileSection title="Introduction">
            <p>{member.introduction || NOT_PROVIDED}</p>
          </ProfileSection>
          <ProfileSection title="Education">
            <dl className="team-profile-facts">
              <div><dt>Program</dt><dd>{member.program || NOT_PROVIDED}</dd></div>
              <div><dt>Year</dt><dd>{member.education || NOT_PROVIDED}</dd></div>
              {member.institution && (
                <div><dt>Institution</dt><dd>{member.institution}</dd></div>
              )}
            </dl>
          </ProfileSection>
          <ProfileSection title="Responsibilities in ScholarSphere">
            <ListOrNotProvided items={member.responsibilities} />
          </ProfileSection>
          <ProfileSection title="Skills & Technologies">
            <ListOrNotProvided items={member.skills} className="team-profile-technologies" />
          </ProfileSection>
          <ProfileSection title="Achievements & Certifications">
            <ListOrNotProvided items={member.achievements} />
          </ProfileSection>
        </div>
        <Link className="button button--primary team-profile-bottom-link" to="/about">
          <span aria-hidden="true">←</span> Back to About Us
        </Link>
      </div>
    </>
  );
}
