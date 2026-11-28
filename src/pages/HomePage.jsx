import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";

const principles = [
  {
    number: "01",
    title: "Find resources",
    description: "Search digital learning materials by topic.",
    icon: "⌕",
  },
  {
    number: "02",
    title: "Explore research",
    description: "Browse research topics across academic disciplines.",
    icon: "↗",
  },
  {
    number: "03",
    title: "Support learning",
    description: "Find resources for your academic goals.",
    icon: "✓",
  },
];

export default function HomePage() {
  const { accessToken } = useAuth();
  return (
    <>
      <section className="hero">
        <div className="hero-inner page-container">
          <div className="hero-copy">
            <p className="eyebrow eyebrow--light">
              <span className="eyebrow-dot" />
              Knowledge. Connected.
            </p>
            <h1>
              Discover Knowledge
            </h1>
            <p className="hero-description">
              Learn. Explore. Grow.
            </p>
            <div className="hero-actions">
              {accessToken ? (
                <>
                  <Link className="button button--light" to="/library">
                    Open the Digital Library <span aria-hidden="true">→</span>
                  </Link>
                  <Link className="button button--outline-light" to="/dashboard">My Dashboard</Link>
                </>
              ) : (
                <>
                  <Link className="button button--light" to="/register">
                    Register <span aria-hidden="true">→</span>
                  </Link>
                  <Link className="button button--outline-light" to="/login">Sign In</Link>
                </>
              )}
            </div>
            <p className="hero-note">
              {accessToken
                ? "Browse resources, save bookmarks and keep track of what you read."
                : "Sign in to browse the Digital Library, save bookmarks and see your reading history."}
            </p>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="art-orbit art-orbit--outer" />
            <div className="art-orbit art-orbit--inner" />
            <div className="art-glow" />
            <div className="art-book">
              <div className="art-book__spine" />
              <div className="art-book__page art-book__page--left">
                <span />
                <span />
                <span />
                <span />
              </div>
              <div className="art-book__page art-book__page--right">
                <span />
                <span />
                <span />
                <span />
              </div>
            </div>
            <div className="art-label art-label--top">
              <span className="art-label__icon">⌕</span>
              Research
            </div>
            <div className="art-label art-label--bottom">
              <span className="art-label__line" />
              Learning
            </div>
            <span className="art-spark art-spark--one">⌕</span>
            <span className="art-spark art-spark--two">·</span>
            <span className="art-spark art-spark--three">+</span>
          </div>
        </div>
        <div className="hero-bottom page-container">
          <span>LEARNING RESOURCES</span>
          <span className="hero-bottom__line" />
          <span>RESEARCH RESOURCES</span>
        </div>
      </section>

      <section className="intro-section page-container" aria-labelledby="intro-title">
        <div className="section-heading">
          <p className="eyebrow">About ScholarSphere</p>
          <h2 id="intro-title">
            Digital learning
            <br />
            <span>and research.</span>
          </h2>
        </div>
        <div className="intro-copy">
          <p>
            Find digital learning materials and research resources in one
            place.
          </p>
          <p>
            ScholarSphere supports resource discovery and controls access with
            FREE and PREMIUM membership levels checked by the server.{" "}
            <Link className="text-link" to="/platform">Our mission</Link> ·{" "}
            <Link className="text-link" to="/help">Help Center</Link>
          </p>
        </div>
      </section>

      <section className="principles-section" aria-labelledby="principles-title">
        <div className="page-container">
          <div className="principles-heading">
            <div>
              <p className="eyebrow">Platform focus</p>
              <h2 id="principles-title">Academic resource discovery.</h2>
            </div>
            <span className="principles-aside">OUR GUIDING PRINCIPLES</span>
          </div>
          <div className="principle-grid">
            {principles.map((principle) => (
              <article className="principle-card" key={principle.number}>
                <div className="principle-card__top">
                  <span className="principle-card__number">
                    {principle.number}
                  </span>
                  <span className="principle-card__icon" aria-hidden="true">
                    {principle.icon}
                  </span>
                </div>
                <h3>{principle.title}</h3>
                <p>{principle.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="closing-section page-container">
        <div>
          <p className="eyebrow eyebrow--light">ScholarSphere</p>
          <h2>Explore academic resources.</h2>
        </div>
        <Link className="button button--outline-light" to="/about">
          About Us <span aria-hidden="true">↗</span>
        </Link>
      </section>
    </>
  );
}
