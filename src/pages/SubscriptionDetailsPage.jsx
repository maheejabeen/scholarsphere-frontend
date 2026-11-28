import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { ContentApiError, contentApi } from "../api/content.js";
import { useAuth } from "../auth/AuthContext.jsx";
import UnavailableFeaturePage from "../components/UnavailableFeaturePage.jsx";

export default function SubscriptionDetailsPage() {
  const { accessToken } = useAuth();
  const [state, setState] = useState({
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

    contentApi
      .getMySubscription(accessToken)
      .then((subscription) => {
        if (active) {
          setState({ status: "ready", subscription, message: "" });
        }
      })
      .catch((error) => {
        if (active) {
          setState({
            status:
              error instanceof ContentApiError && error.status === 401
                ? "unauthenticated"
                : "unavailable",
            subscription: null,
            message:
              error instanceof Error
                ? error.message
                : "Subscription details are unavailable.",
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

  if (state.status === "unauthenticated") {
    return (
      <UnavailableFeaturePage
        eyebrow="SUBSCRIPTION DETAILS"
        title="Sign in again"
        description="The subscription service did not accept the current session."
        requirements={[state.message]}
        links={[{ to: "/login", label: "Sign In" }]}
      />
    );
  }

  if (state.status === "unavailable") {
    return (
      <UnavailableFeaturePage
        eyebrow="SUBSCRIPTION DETAILS"
        title="Subscription details unavailable"
        description={state.message}
        requirements={[
          "A reachable subscription service with a verified response contract.",
          "The existing reported endpoint is GET /api/access/subscription/my; live availability has not been confirmed.",
        ]}
        links={[{ to: "/subscription/plans", label: "Subscription Plans" }]}
      />
    );
  }

  return (
    <section className="subscription-details-page page-container">
      <p className="eyebrow">YOUR ACCOUNT</p>
      <h1>Subscription Details</h1>
      {state.status === "loading" && (
        <p className="dashboard-subscription-state" role="status">
          Loading subscription details…
        </p>
      )}
      {state.status === "ready" && (
        <>
          <dl className="dashboard-details subscription-details">
            <div>
              <dt>Current plan</dt>
              <dd>{state.subscription.planName || "Unavailable"}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{state.subscription.status}</dd>
            </div>
            {state.subscription.startDate && (
              <div>
                <dt>Start date</dt>
                <dd>{state.subscription.startDate}</dd>
              </div>
            )}
            {state.subscription.expiryDate && (
              <div>
                <dt>Expiry date</dt>
                <dd>{state.subscription.expiryDate}</dd>
              </div>
            )}
            {state.subscription.active !== null && (
              <div>
                <dt>Currently active</dt>
                <dd>{state.subscription.active ? "Yes" : "No"}</dd>
              </div>
            )}
          </dl>
          <p className="subscription-details__notice" role="note">
            Information is displayed from the subscription response; the
            endpoint contract has not been verified against a live backend.
          </p>
        </>
      )}
      <nav className="unavailable-feature__links" aria-label="Related pages">
        <Link className="button button--light" to="/subscription/plans">
          Subscription Plans
        </Link>
        <Link className="button button--light" to="/account">
          My Account
        </Link>
      </nav>
    </section>
  );
}
