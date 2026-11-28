import { useState } from "react";
import { Link } from "react-router-dom";
import { contentApi, ContentApiError } from "../api/content.js";
import { useAuth } from "../auth/AuthContext.jsx";
import { PageHeader } from "../components/StateBlocks.jsx";

/**
 * Admin area. The link only appears for ADMIN sessions, but that is convenience only:
 * the Access Service itself refuses PREMIUM grants from any non-ADMIN token.
 */
export default function AdminDashboardPage() {
  const { accessToken, isAdmin } = useAuth();
  const [values, setValues] = useState({ userId: "", durationDays: "30" });
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState({ kind: "", message: "" });
  const [submitting, setSubmitting] = useState(false);

  if (!isAdmin) {
    return (
      <section className="not-found page-container" role="alert">
        <p className="eyebrow">Access denied</p>
        <h1>Administrators only</h1>
        <p className="body-copy">Your account does not have the administrator role.</p>
        <Link className="button button--primary" to="/dashboard">Back to Dashboard</Link>
      </section>
    );
  }

  function validate() {
    const next = {};
    if (!/^\d+$/.test(values.userId) || Number(values.userId) < 1) {
      next.userId = "Enter the user's numeric ID (shown on their My Account page).";
    }
    const days = Number(values.durationDays);
    if (!/^\d+$/.test(values.durationDays) || days < 1 || days > 365) {
      next.durationDays = "Enter a number of days from 1 to 365.";
    }
    return next;
  }

  async function submit(event) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    setResult({ kind: "", message: "" });
    if (Object.keys(nextErrors).length > 0) {
      return;
    }
    setSubmitting(true);
    try {
      const response = await contentApi.grantPremium(
        { userId: Number(values.userId), durationDays: Number(values.durationDays) },
        accessToken,
      );
      setResult({
        kind: "success",
        message: `PREMIUM granted to user ${response.userId} until ${String(response.endDate).slice(0, 10)}.`,
      });
    } catch (error) {
      setResult({
        kind: "error",
        message:
          error instanceof ContentApiError && error.reason
            ? error.reason
            : error instanceof Error
              ? error.message
              : "The grant could not be completed.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="admin-page">
      <PageHeader
        eyebrow="Administrator area"
        title="Admin Dashboard"
        description="Grant PREMIUM to a user for a set period. There is no payment: this is the only way to get PREMIUM."
      />
      <section className="page-container page-section admin-layout">
        <form className="admin-form dashboard-card" onSubmit={submit} noValidate aria-busy={submitting}>
          <h2>Grant PREMIUM</h2>
          <div className="auth-field">
            <label htmlFor="grant-user">User ID</label>
            <input
              id="grant-user"
              inputMode="numeric"
              value={values.userId}
              onChange={(event) => setValues((current) => ({ ...current, userId: event.target.value.trim() }))}
              aria-invalid={Boolean(errors.userId)}
              aria-describedby={errors.userId ? "grant-user-error" : undefined}
            />
            {errors.userId && <p className="auth-field__error" id="grant-user-error" role="alert">{errors.userId}</p>}
          </div>
          <div className="auth-field">
            <label htmlFor="grant-days">Duration (days)</label>
            <input
              id="grant-days"
              inputMode="numeric"
              value={values.durationDays}
              onChange={(event) => setValues((current) => ({ ...current, durationDays: event.target.value.trim() }))}
              aria-invalid={Boolean(errors.durationDays)}
              aria-describedby={errors.durationDays ? "grant-days-error" : undefined}
            />
            {errors.durationDays && (
              <p className="auth-field__error" id="grant-days-error" role="alert">{errors.durationDays}</p>
            )}
          </div>
          {result.message && (
            <p className={`auth-status-notice auth-status-notice--${result.kind}`} role={result.kind === "error" ? "alert" : "status"}>
              {result.message}
            </p>
          )}
          <button className="button button--primary" type="submit" disabled={submitting}>
            {submitting ? "Granting…" : "Grant PREMIUM"}
          </button>
          <p className="section-note">
            The server refuses a grant when the user already has an active PREMIUM subscription.
          </p>
        </form>

        <div className="info-panel">
          <h2>Not available in this version</h2>
          <ul className="check-list check-list--muted">
            <li>Revoking PREMIUM before its end date</li>
            <li>A user list and an audit log of grants</li>
            <li>Content management screens (resources are added with the content API)</li>
            <li>Platform analytics</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
