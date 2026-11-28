import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { contentApi } from "../api/content.js";
import { useAuth } from "../auth/AuthContext.jsx";
import { ErrorState, LoadingState, PageHeader } from "../components/StateBlocks.jsx";

/**
 * Membership & Benefits. The rules listed here are the ones the Access Service enforces
 * (see access-service AccessController). Plan records are read from the server when signed in.
 */
export default function MembershipPage() {
  const { accessToken } = useAuth();
  const [plans, setPlans] = useState({ status: "idle", items: [], message: "" });
  const [mine, setMine] = useState({ status: "idle", subscription: null });

  useEffect(() => {
    if (!accessToken) {
      return undefined;
    }
    let active = true;
    setPlans({ status: "loading", items: [], message: "" });
    setMine({ status: "loading", subscription: null });
    contentApi
      .getPlans(accessToken)
      .then((items) => active && setPlans({ status: "ready", items, message: "" }))
      .catch((error) => active && setPlans({ status: "error", items: [], message: error.message }));
    contentApi
      .getMySubscription(accessToken)
      .then((subscription) => active && setMine({ status: "ready", subscription }))
      .catch(() => active && setMine({ status: "error", subscription: null }));
    return () => {
      active = false;
    };
  }, [accessToken]);

  return (
    <div className="membership-page">
      <PageHeader
        eyebrow="Membership"
        title="Membership & Benefits"
        description="ScholarSphere has two subscription levels. The server checks your level every time you open a resource."
      />

      <section className="page-container page-section">
        {accessToken && mine.status === "ready" && mine.subscription && (
          <div className="current-plan" role="status">
            <span aria-hidden="true">🎟️</span>
            <p>
              Your current plan: <strong>{mine.subscription.planName || "FREE"}</strong>
              {mine.subscription.expiryDate && <> · active until {mine.subscription.expiryDate.slice(0, 10)}</>}
              {mine.subscription.active === false && <> · not active</>}
            </p>
            <Link className="text-link" to="/subscription/details">Subscription details</Link>
          </div>
        )}

        <div className="plan-grid">
          <article className="plan-card">
            <p className="plan-card__badge">Default</p>
            <h2>FREE</h2>
            <ul className="check-list">
              <li>Every new account starts on FREE. You cannot choose another level when registering.</li>
              <li>Open every resource marked <strong>Free</strong> after signing in.</li>
              <li>Bookmarks and your own reading history.</li>
            </ul>
          </article>
          <article className="plan-card plan-card--premium">
            <p className="plan-card__badge">Granted by an administrator</p>
            <h2>PREMIUM</h2>
            <ul className="check-list">
              <li>Everything in FREE, plus resources marked <strong>Premium</strong>.</li>
              <li>Valid for a set number of days (1 to 365). After the end date, Premium resources are refused again.</li>
              <li>Checked against the subscription database on every access, not taken from the browser.</li>
            </ul>
          </article>
        </div>

        <div className="info-panel">
          <h2>How to get PREMIUM</h2>
          <p>
            PREMIUM can only be granted by a ScholarSphere administrator. There is <strong>no online payment</strong>{" "}
            and no self-upgrade button: the server refuses upgrade requests from regular accounts.
          </p>
          <p>
            Administrator is a separate <em>role</em>, not a plan. Administrators can open every resource so they can
            check the catalogue.
          </p>
        </div>

        <h2 className="section-title">Plan records on the server</h2>
        {!accessToken && (
          <p className="section-note">
            <Link className="text-link" to="/login" state={{ from: "/membership" }}>Sign in</Link> to see the plan
            records stored by the access service and your current plan.
          </p>
        )}
        {plans.status === "loading" && <LoadingState>Loading plans…</LoadingState>}
        {plans.status === "error" && <ErrorState message={`Plans are unavailable. ${plans.message}`} />}
        {plans.status === "ready" && (
          <div className="plan-grid">
            {plans.items.map((plan) => (
              <article className="plan-card plan-card--server" key={plan.id}>
                <h3>{plan.name}</h3>
                {plan.description && <p>{plan.description}</p>}
                {plan.duration && <p className="plan-card__meta">Duration: {plan.duration}</p>}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
