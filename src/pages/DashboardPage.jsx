import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { contentApi, ContentApiError } from "../api/content.js";
import { useAuth } from "../auth/AuthContext.jsx";
import { usageApi } from "../api/usage.js";
import { formatDateTime } from "../utils/format.js";
import { useCatalog } from "../hooks/useCatalog.js";

function UnavailableNotice({ children }) {
  return (
    <div className="dashboard-unavailable" role="status">
      <span className="dashboard-unavailable__icon" aria-hidden="true">
        i
      </span>
      <p>{children}</p>
    </div>
  );
}

/** The three most recent entries of the user's real reading history. */
function RecentHistory({ accessToken }) {
  const catalog = useCatalog();
  const titles = new Map(catalog.items.map((item) => [item.id, item.title]));
  const [state, setState] = useState({ status: "loading", rows: [] });
  useEffect(() => {
    let active = true;
    usageApi
      .getMyHistory(accessToken)
      .then((rows) => active && setState({ status: "ready", rows: rows.slice(0, 3) }))
      .catch(() => active && setState({ status: "error", rows: [] }));
    return () => {
      active = false;
    };
  }, [accessToken]);

  if (state.status === "loading") {
    return <p className="dashboard-subscription-state" role="status">Loading your recent activity…</p>;
  }
  if (state.status === "error") {
    return <UnavailableNotice>Your reading history could not be loaded right now.</UnavailableNotice>;
  }
  if (state.rows.length === 0) {
    return (
      <div className="dashboard-history__empty">
        <span aria-hidden="true">📖</span>
        <h3>Nothing opened yet</h3>
        <p>Resources you open appear here.</p>
        <Link className="dashboard-plans-link" to="/library">Browse the Digital Library</Link>
      </div>
    );
  }
  return (
    <>
      <ul className="dashboard-history__list">
        {state.rows.map((row) => (
          <li key={row.id || row.timestamp}>
            <Link to={`/library/content/${encodeURIComponent(row.contentId)}`}>
              {titles.get(row.contentId) || `Resource ${row.contentId}`}
            </Link>
            <span>{formatDateTime(row.timestamp)}</span>
          </li>
        ))}
      </ul>
      <Link className="dashboard-plans-link" to="/reading-history">See full reading history</Link>
    </>
  );
}

export default function DashboardPage() {
  const { accessToken } = useAuth();
  const [subscriptionState, setSubscriptionState] = useState({
    status: "loading",
    subscription: null,
    message: "",
  });

  useEffect(() => {
    let active = true;
    if (!accessToken) {
      return () => {
        active = false;
      };
    }

    setSubscriptionState({
      status: "loading",
      subscription: null,
      message: "",
    });
    contentApi
      .getMySubscription(accessToken)
      .then((subscription) => {
        if (active) {
          setSubscriptionState({
            status: "ready",
            subscription,
            message: "",
          });
        }
      })
      .catch((error) => {
        if (active) {
          setSubscriptionState({
            status:
              error instanceof ContentApiError && error.status === 401
                ? "unauthenticated"
                : "unavailable",
            subscription: null,
            message:
              error instanceof Error
                ? error.message
                : "Subscription information is unavailable.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [accessToken]);

  if (!accessToken) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="dashboard-page">
      <section className="dashboard-heading page-container">
        <p className="eyebrow">YOUR ACCOUNT</p>
        <h1>Your Dashboard</h1>
        <p>Review your account information and recent activity.</p>
      </section>

      <div className="dashboard-content page-container">
        <section className="dashboard-summary" aria-label="Account overview">
          <article className="dashboard-card">
            <div className="dashboard-card__heading">
              <span className="dashboard-card__icon" aria-hidden="true">
                ◉
              </span>
              <h2>Account summary</h2>
            </div>
            <dl className="dashboard-details">
              <div>
                <dt>Profile details</dt>
                <dd>Unavailable</dd>
              </div>
            </dl>
            <UnavailableNotice>
              Account details are unavailable because no verified profile
              endpoint is configured.
            </UnavailableNotice>
          </article>

          <article className="dashboard-card">
            <div className="dashboard-card__heading">
              <span className="dashboard-card__icon" aria-hidden="true">
                ☆
              </span>
              <h2>Subscription status</h2>
            </div>
            {subscriptionState.status === "loading" && (
              <p className="dashboard-subscription-state" role="status">
                Loading subscription status…
              </p>
            )}
            {subscriptionState.status === "ready" && (
              <>
                <dl className="dashboard-details">
                  {subscriptionState.subscription.planName && (
                    <div>
                      <dt>Plan</dt>
                      <dd>{subscriptionState.subscription.planName}</dd>
                    </div>
                  )}
                  <div>
                    <dt>Status</dt>
                    <dd>{subscriptionState.subscription.status}</dd>
                  </div>
                </dl>
                <Link className="dashboard-plans-link" to="/membership">
                  View subscription plans
                </Link>
              </>
            )}
            {subscriptionState.status === "unavailable" && (
              <UnavailableNotice>
                Subscription information is unavailable or could not be
                verified. {subscriptionState.message}
              </UnavailableNotice>
            )}
            {subscriptionState.status === "unauthenticated" && (
              <UnavailableNotice>
                Sign in again to verify subscription information.
                <Link className="dashboard-plans-link" to="/login">
                  Sign In
                </Link>
              </UnavailableNotice>
            )}
          </article>
        </section>

        <section
          className="dashboard-history dashboard-card"
          aria-labelledby="dashboard-history-title"
        >
          <div className="dashboard-section-heading">
            <div>
              <p className="eyebrow">ACTIVITY</p>
              <h2 id="dashboard-history-title">Recently accessed resources</h2>
            </div>
          </div>
          <RecentHistory accessToken={accessToken} />
        </section>

        <section className="dashboard-explore" aria-labelledby="dashboard-explore-title">
          <div>
            <p className="eyebrow eyebrow--light">SCHOLARSPHERE</p>
            <h2 id="dashboard-explore-title">Explore academic resources</h2>
            <p>Search the Digital Library, explore topics or open your bookmarks.</p>
          </div>
          <Link className="button button--light" to="/library">
            Digital Library <span aria-hidden="true">→</span>
          </Link>
        </section>
      </div>
    </div>
  );
}
