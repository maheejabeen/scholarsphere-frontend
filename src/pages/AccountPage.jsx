import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ContentApiError, contentApi } from "../api/content.js";
import { useAuth } from "../auth/AuthContext.jsx";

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

function AccountValue({ label, value }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value || "Unavailable"}</dd>
    </div>
  );
}

export default function AccountPage() {
  const { accessToken, account, clearSession } = useAuth();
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
          if (error instanceof ContentApiError && error.status === 401) {
            clearSession();
          }
        }
      });

    return () => {
      active = false;
    };
  }, [accessToken, clearSession]);

  return (
    <div className="account-page dashboard-page">
      <section className="dashboard-heading page-container">
        <p className="eyebrow">YOUR ACCOUNT</p>
        <h1>My Account</h1>
        <p>View the account and subscription details available to you.</p>
      </section>

      <div className="account-content dashboard-content page-container">
        <div className="account-summary">
          <section className="dashboard-card" aria-labelledby="account-details-title">
            <div className="dashboard-card__heading">
              <span className="dashboard-card__icon" aria-hidden="true">
                ◉
              </span>
              <h2 id="account-details-title">Personal details</h2>
            </div>
            <dl className="dashboard-details">
              <AccountValue
                label="Full name"
                value={accessToken ? account?.fullName : null}
              />
              <AccountValue
                label="Email address"
                value={accessToken ? account?.email : null}
              />
              <AccountValue
                label="User ID"
                value={accessToken ? account?.userId : null}
              />
              <AccountValue
                label="Account role"
                value={accessToken ? account?.role : null}
              />
              <AccountValue
                label="Account status"
                value={accessToken ? account?.status : null}
              />
            </dl>
            {!accessToken ? (
              <UnavailableNotice>
                Sign in to view details returned by the authenticated backend.
              </UnavailableNotice>
            ) : (
              <UnavailableNotice>
                These details come from your sign-in response. Account status
                is not provided by the server, so it is shown as unavailable.
              </UnavailableNotice>
            )}
          </section>

          <section
            className="dashboard-card"
            aria-labelledby="account-subscription-title"
          >
            <div className="dashboard-card__heading">
              <span className="dashboard-card__icon" aria-hidden="true">
                ☆
              </span>
              <h2 id="account-subscription-title">Subscription details</h2>
            </div>
            <dl className="dashboard-details">
              <AccountValue
                label="Current plan"
                value={
                  accessToken && subscriptionState.status === "ready"
                    ? subscriptionState.subscription.planName
                    : null
                }
              />
              <AccountValue
                label="Status"
                value={
                  accessToken && subscriptionState.status === "ready"
                    ? subscriptionState.subscription.status
                    : null
                }
              />
              <AccountValue
                label="Start date"
                value={
                  accessToken && subscriptionState.status === "ready"
                    ? subscriptionState.subscription.startDate
                    : null
                }
              />
              <AccountValue
                label="Expiry date"
                value={
                  accessToken && subscriptionState.status === "ready"
                    ? subscriptionState.subscription.expiryDate
                    : null
                }
              />
              <AccountValue
                label="Currently active"
                value={
                  accessToken &&
                  subscriptionState.status === "ready" &&
                  subscriptionState.subscription.active !== null
                    ? subscriptionState.subscription.active
                      ? "Yes"
                      : "No"
                    : null
                }
              />
            </dl>
            {!accessToken && (
              <UnavailableNotice>
                Subscription details are unavailable until you sign in.
              </UnavailableNotice>
            )}
            {accessToken && subscriptionState.status === "loading" && (
              <p className="dashboard-subscription-state" role="status">
                Loading subscription details…
              </p>
            )}
            {accessToken && subscriptionState.status === "ready" && (
              <>
                <Link className="dashboard-plans-link" to="/subscription/plans">
                  View subscription plans
                </Link>
                <Link
                  className="dashboard-plans-link"
                  to="/subscription/details"
                >
                  View subscription details
                </Link>
              </>
            )}
            {accessToken && subscriptionState.status === "unavailable" && (
              <UnavailableNotice>
                Subscription information is unavailable or could not be
                verified. {subscriptionState.message}
              </UnavailableNotice>
            )}
            {accessToken && subscriptionState.status === "unauthenticated" && (
              <UnavailableNotice>
                Sign in again to verify subscription information.
                <Link className="dashboard-plans-link" to="/login">
                  Sign In
                </Link>
              </UnavailableNotice>
            )}
          </section>
        </div>

        <section
          className="dashboard-card account-actions"
          aria-labelledby="account-actions-title"
        >
          <div className="dashboard-card__heading">
            <span className="dashboard-card__icon" aria-hidden="true">
              →
            </span>
            <h2 id="account-actions-title">Account actions</h2>
          </div>
          <div className="account-actions__links">
            {!accessToken && (
              <Link className="button button--primary" to="/login">
                Sign In
              </Link>
            )}
            <Link className="button button--primary" to="/library">
              Digital Library
            </Link>
            <Link className="button button--light" to="/dashboard">
              Dashboard
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
