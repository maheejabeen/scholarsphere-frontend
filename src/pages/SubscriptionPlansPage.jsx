import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { contentApi, ContentApiError } from "../api/content.js";
import { useAuth } from "../auth/AuthContext.jsx";

export default function SubscriptionPlansPage() {
  const { accessToken } = useAuth();
  const [state, setState] = useState({ status: "loading", plans: [] });

  useEffect(() => {
    let active = true;
    setState({ status: "loading", plans: [] });

    if (!accessToken) {
      return () => {
        active = false;
      };
    }

    contentApi
      .getPlans(accessToken)
      .then((plans) => {
        if (active) {
          setState({ status: "ready", plans });
        }
      })
      .catch((error) => {
        if (active) {
          setState({
            status:
              error instanceof ContentApiError && error.status === 401
                ? "unauthenticated"
                : "error",
            plans: [],
            message:
              error instanceof Error
                ? error.message
                : "Subscription plans are unavailable.",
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
    <section className="subscription-page page-container">
      <p className="eyebrow">CONTENT ACCESS</p>
      <h1>Subscription plans</h1>
      <p className="subscription-page__intro">
        Plans shown here are returned by ScholarSphere account services.
      </p>

      {state.status === "loading" && (
        <p className="subscription-state" role="status">
          Loading subscription plans…
        </p>
      )}

      {state.status === "error" && (
        <div className="subscription-state subscription-state--error" role="alert">
          {state.message}
        </div>
      )}
      {state.status === "unauthenticated" && (
        <div className="subscription-state subscription-state--error" role="alert">
          Sign in again to view subscription plans.
          <Link className="catalog-retry-link" to="/login">
            Sign In
          </Link>
        </div>
      )}

      {state.status === "ready" && state.plans.length === 0 && (
        <p className="subscription-state" role="status">
          No subscription plans are currently available.
        </p>
      )}

      {state.status === "ready" && state.plans.length > 0 && (
        <div className="subscription-plans">
          {state.plans.map((plan) => (
            <article className="subscription-plan" key={plan.id}>
              <h2>{plan.name}</h2>
              {plan.description && <p>{plan.description}</p>}
              {(plan.price || plan.duration) && (
                <dl className="subscription-plan__facts">
                  {plan.price && (
                    <div>
                      <dt>Price (as provided by the service)</dt>
                      <dd>{plan.price}</dd>
                    </div>
                  )}
                  {plan.duration && (
                    <div>
                      <dt>Duration</dt>
                      <dd>{plan.duration}</dd>
                    </div>
                  )}
                </dl>
              )}
              {plan.benefits.length > 0 && (
                <ul>
                  {plan.benefits.map((benefit) => (
                    <li key={benefit}>{benefit}</li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>
      )}

      <p className="subscription-demo-note" role="note">
        Plan activation is unavailable until the backend request contract is
        confirmed. No payment processing is provided here.
      </p>
      <Link className="back-link" to="/dashboard">
        <span aria-hidden="true">←</span> Back to Dashboard
      </Link>
    </section>
  );
}
