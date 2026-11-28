import { Link } from "react-router-dom";

export default function ContentCard({ item, accessState = null }) {
  const isBackendResource = item.source === "backend";
  const detailPath = isBackendResource
    ? `/library/content/${encodeURIComponent(item.id)}`
    : `/library/${item.id}`;
  const accessLabel = isBackendResource
    ? item.accessType === "premium"
      ? "Premium Access"
      : "Free Access"
    : item.access;

  return (
    <article className="content-card">
      <Link
        className={`content-cover content-cover--${item.cover}`}
        to={detailPath}
        aria-label={`View ${isBackendResource ? "resource" : "UI sample"} details for ${item.title}`}
      >
        <span className="content-cover__type">{item.type}</span>
        <span className="content-cover__mark" aria-hidden="true">
          {item.mark}
        </span>
        <span className="content-cover__brand">
          {isBackendResource
            ? "SCHOLARSPHERE · CONTENT API"
            : "SCHOLARSPHERE · UI PREVIEW"}
        </span>
      </Link>
      <div className="content-card__body">
        <div className="content-card__meta">
          <span>{item.type}</span>
          <span
            className={`access-badge access-badge--${item.accessType}`}
            title={
              isBackendResource
                ? "Access tier from resource metadata; access is verified separately"
                : "Example access tier only; no access decision is made"
            }
          >
            {accessLabel}
          </span>
        </div>
        <h2>
          <Link to={detailPath}>{item.title}</Link>
        </h2>
        <p className="content-card__creator">{item.creator}</p>
        <p className="content-card__description">{item.description}</p>
        <div className="content-card__footer">
          {isBackendResource ? (
            <span
              className={`resource-access-state resource-access-state--${accessState?.status || "checking"}`}
              role="status"
            >
              {accessState?.status === "allowed"
                ? "Access permitted"
                : accessState?.status === "expired"
                  ? "Subscription expired"
                  : accessState?.status === "subscription_required"
                    ? "Subscription required"
                : accessState?.status === "denied"
                  ? "Access denied"
                  : accessState?.status === "unauthenticated"
                    ? "Sign in to check access"
                    : accessState?.status === "unavailable"
                      ? "Access unavailable"
                      : accessState?.status === "checking"
                        ? "Checking access…"
                        : "Open details to check access"}
            </span>
          ) : (
            <span>{item.readTime}</span>
          )}
          {isBackendResource &&
            accessState?.status === "unauthenticated" && (
              <Link className="content-card__link" to="/login">
                Sign In
              </Link>
            )}
          {isBackendResource &&
            (["expired", "subscription_required"].includes(
              accessState?.status,
            ) ||
              (accessState?.status === "denied" &&
                item.accessType === "premium")) && (
              <Link className="content-card__link" to="/subscription/plans">
                View Plans
              </Link>
            )}
          <Link className="content-card__link" to={detailPath}>
            View Details <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
