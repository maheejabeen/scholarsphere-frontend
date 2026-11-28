import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import NavDropdown from "./NavDropdown.jsx";

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 32 32" fill="none">
        <path
          d="M5 8.5c4.4-1.2 8.1-.6 11 2v14c-2.9-2.6-6.6-3.2-11-2v-14Z"
          fill="currentColor"
        />
        <path
          d="M27 8.5c-4.4-1.2-8.1-.6-11 2v14c2.9-2.6 6.6-3.2 11-2v-14Z"
          fill="currentColor"
          opacity=".56"
        />
        <path d="M16 10.5v14" stroke="white" strokeWidth="1.4" />
      </svg>
    </span>
  );
}

// One place that defines the menu, used by both the desktop and the mobile navigation.
export const exploreLinks = [
  { to: "/explore", label: "Topics" },
  { to: "/featured", label: "Featured" },
  { to: "/recently-added", label: "Recently Added" },
  { to: "/popular", label: "Popular" },
];

export const libraryLinks = [
  { to: "/library", label: "All Resources", end: true },
  { to: "/library/books", label: "Books" },
  { to: "/library/journals", label: "Journals" },
  { to: "/library/research-papers", label: "Research Papers" },
  { to: "/library/learning-resources", label: "Learning Resources" },
];

export const learningLinks = [
  { to: "/bookmarks", label: "Bookmarks" },
  { to: "/reading-history", label: "Reading History" },
];

export default function AppLayout() {
  const { accessToken, isAdmin, clearSession } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  function signOut() {
    clearSession();
    navigate("/", { replace: true });
  }

  const accountLinks = [
    { to: "/dashboard", label: "Dashboard" },
    { to: "/account", label: "My Account" },
    ...(isAdmin ? [{ to: "/admin", label: "Admin" }] : []),
    { to: "/sign-out", label: "Sign Out", onClick: signOut },
  ];

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <header className="site-header">
        <div className="header-inner page-container">
          <Link className="brand" to="/" aria-label="ScholarSphere home">
            <BrandMark />
            <span className="brand__name">Scholar<span>Sphere</span></span>
          </Link>

          <nav className="primary-nav primary-nav--desktop" aria-label="Main navigation">
            <NavLink className="nav-link" to="/" end>Home</NavLink>
            <NavDropdown label="Explore" items={exploreLinks} />
            <NavDropdown label="Digital Library" items={libraryLinks} />
            {accessToken && <NavDropdown label="My Learning" items={learningLinks} />}
            <NavLink className="nav-link" to="/membership">Membership</NavLink>
            <NavLink className="nav-link" to="/about">About Us</NavLink>
            <NavLink className="nav-link" to="/help">Help Center</NavLink>
          </nav>

          <div className="header-actions">
            {accessToken ? (
              <div className="header-actions__desktop">
                <NavDropdown label="Account" items={accountLinks} />
              </div>
            ) : (
              <div className="header-actions__desktop">
                <Link className="button button--ghost button--small" to="/login">Sign In</Link>
                <Link className="button button--primary button--small" to="/register">Register</Link>
              </div>
            )}
            <button
              type="button"
              className="menu-toggle"
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMobileOpen((current) => !current)}
            >
              <span aria-hidden="true">{mobileOpen ? "✕" : "☰"}</span>
              <span className="menu-toggle__label">Menu</span>
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav id="mobile-navigation" className="mobile-nav" aria-label="Main navigation">
            <div className="page-container mobile-nav__inner">
              <NavLink className="mobile-nav__link" to="/" end>Home</NavLink>
              <MobileGroup title="Explore" links={exploreLinks} />
              <MobileGroup title="Digital Library" links={libraryLinks} />
              {accessToken && <MobileGroup title="My Learning" links={learningLinks} />}
              <NavLink className="mobile-nav__link" to="/membership">Membership</NavLink>
              <NavLink className="mobile-nav__link" to="/about">About Us</NavLink>
              <NavLink className="mobile-nav__link" to="/help">Help Center</NavLink>
              {accessToken ? (
                <MobileGroup title="Account" links={accountLinks} />
              ) : (
                <div className="mobile-nav__actions">
                  <Link className="button button--ghost" to="/login">Sign In</Link>
                  <Link className="button button--primary" to="/register">Register</Link>
                </div>
              )}
            </div>
          </nav>
        )}
      </header>

      <main id="main-content" className="site-main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="footer-inner page-container">
          <Link className="footer-brand" to="/">ScholarSphere</Link>
          <p>Digital Knowledge Platform and Content Access Management System</p>
          <nav className="footer-links" aria-label="Footer">
            <Link to="/platform">Our Mission &amp; Platform</Link>
            <Link to="/membership">Membership</Link>
            <Link to="/help">Help Center</Link>
            <Link to="/about">About Us</Link>
          </nav>
          <span className="footer-note">B.Tech CSE academic project · 2026</span>
        </div>
      </footer>
    </div>
  );
}

function MobileGroup({ title, links }) {
  return (
    <div className="mobile-nav__group">
      <p className="mobile-nav__title">{title}</p>
      {links.map((link) =>
        link.onClick ? (
          <button key={link.to} type="button" className="mobile-nav__link mobile-nav__link--button" onClick={link.onClick}>
            {link.label}
          </button>
        ) : (
          <NavLink key={link.to} className="mobile-nav__link mobile-nav__link--sub" to={link.to} end={link.end}>
            {link.label}
          </NavLink>
        ),
      )}
    </div>
  );
}
