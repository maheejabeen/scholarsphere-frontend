import { Link } from "react-router-dom";
import { PageHeader } from "../components/StateBlocks.jsx";

// Describes the platform's purpose and the features that exist in this version.
const features = [
  { icon: "📚", title: "One digital catalogue", text: "Books, journals, research papers and learning resources in one searchable Digital Library." },
  { icon: "🔐", title: "Server-checked access", text: "Every time a resource is opened, the server checks your account and plan." },
  { icon: "🎟️", title: "Clear membership levels", text: "FREE and PREMIUM levels with rules that are enforced, not just displayed." },
  { icon: "🔖", title: "Personal learning tools", text: "Bookmarks and a private reading history for each account." },
  { icon: "🧭", title: "Discovery", text: "Explore by topic, see recently added resources and what readers open most." },
];

export default function PlatformPage() {
  return (
    <div className="platform-page">
      <PageHeader
        eyebrow="ScholarSphere"
        title="Our Mission & Platform"
        description="ScholarSphere – Digital Knowledge Platform and Content Access Management System, a B.Tech CSE academic project."
      />
      <section className="page-container page-section">
        <div className="mission-grid">
          <div className="info-panel">
            <h2>Purpose</h2>
            <p>
              To bring digital learning resources together in one place and to control who may open each resource
              in a transparent, secure way.
            </p>
          </div>
          <div className="info-panel">
            <h2>Vision</h2>
            <p>
              A platform where learners can find relevant material quickly, understand exactly what they can access,
              and keep track of their own learning.
            </p>
          </div>
          <div className="info-panel">
            <h2>Benefits for learners</h2>
            <p>
              Less time searching, clear access rules, and personal tools that are private to each account.
            </p>
          </div>
        </div>

        <h2 className="section-title">What the platform does today</h2>
        <div className="feature-grid">
          {features.map((feature) => (
            <article className="feature-card" key={feature.title}>
              <span aria-hidden="true">{feature.icon}</span>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
            </article>
          ))}
        </div>

        <div className="info-panel">
          <h2>Not available yet</h2>
          <p>
            Full-text reading and PDF files, online payment, notifications and interfaces in other languages are not
            part of this version.
          </p>
        </div>

        <p className="section-note">
          Meet the team on <Link className="text-link" to="/about">About Us</Link>.
        </p>
      </section>
    </div>
  );
}
