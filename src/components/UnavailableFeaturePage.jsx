import { Link } from "react-router-dom";

export default function UnavailableFeaturePage({
  eyebrow = "BACKEND CAPABILITY REQUIRED",
  title,
  description,
  requirements,
  links = [],
}) {
  return (
    <section className="unavailable-feature page-container">
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p className="body-copy">{description}</p>
      <div className="unavailable-feature__notice" role="status">
        <strong>Not connected</strong>
        <p>
          This page does not show sample or invented account data, and no
          changes can be made here.
        </p>
      </div>
      <section
        className="unavailable-feature__requirements"
        aria-labelledby="backend-requirements-title"
      >
        <h2 id="backend-requirements-title">Backend support needed</h2>
        <ul>
          {requirements.map((requirement) => (
            <li key={requirement}>{requirement}</li>
          ))}
        </ul>
      </section>
      {links.length > 0 && (
        <nav className="unavailable-feature__links" aria-label="Related pages">
          {links.map((link) => (
            <Link className="button button--light" key={link.to} to={link.to}>
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </section>
  );
}
