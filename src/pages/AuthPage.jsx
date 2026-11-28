import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { authApi, ApiError } from "../api/auth.js";
import { useAuth } from "../auth/AuthContext.jsx";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateForm(mode, values) {
  const errors = {};

  if (mode === "register" && values.fullName.trim().length < 2) {
    errors.fullName = "Enter your name (at least 2 characters).";
  }

  if (!emailPattern.test(values.email.trim())) {
    errors.email = "Enter a valid email.";
  }

  if (!values.password) {
    errors.password = "Enter a password.";
  } else if (
    mode === "register" &&
    (values.password.length < 8 || !/\d/.test(values.password))
  ) {
    errors.password = "Use 8+ characters and at least one number.";
  }

  if (mode === "register" && !values.confirmPassword) {
    errors.confirmPassword = "Confirm your password.";
  } else if (
    mode === "register" &&
    values.confirmPassword !== values.password
  ) {
    errors.confirmPassword = "Passwords do not match.";
  }

  return errors;
}

function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete,
  error,
  hint,
}) {
  const [visible, setVisible] = useState(false);
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className="auth-field">
      <label htmlFor={id}>{label}</label>
      <div className={`auth-input-wrap${error ? " has-error" : ""}`}>
        <input
          id={id}
          name={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={[hintId, errorId].filter(Boolean).join(" ") || undefined}
          aria-required="true"
        />
        <button
          className="password-toggle"
          type="button"
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={visible}
          onClick={() => setVisible((current) => !current)}
        >
          {visible ? "Hide" : "Show"}
        </button>
      </div>
      {hint && !error && (
        <p className="auth-field__hint" id={hintId}>
          {hint}
        </p>
      )}
      {error && (
        <p className="auth-field__error" id={errorId} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const [values, setValues] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState("");
  const [noticeKind, setNoticeKind] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { setSession, sessionExpired } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  // Where to go after signing in: the protected page the visitor asked for, or the dashboard.
  const returnTo =
    typeof location.state?.from === "string" && location.state.from.startsWith("/")
      ? location.state.from
      : "/dashboard";
  const redirectNotice = !isRegister
    ? sessionExpired
      ? "Your session has ended. Please sign in again."
      : location.state?.from
        ? "Please sign in to continue."
        : ""
    : "";

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
    setNotice("");
    setNoticeKind("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    const nextErrors = validateForm(mode, values);
    setErrors(nextErrors);
    setNotice("");
    setNoticeKind("");

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const email = values.email.trim();
    const password = values.password;
    const name = values.fullName.trim();
    setValues((current) => ({
      ...current,
      password: "",
      confirmPassword: "",
    }));
    setIsSubmitting(true);

    try {
      if (isRegister) {
        const response = await authApi.register({ name, email, password });
        const message =
          typeof response?.message === "string"
            ? response.message
            : "Registration successful. You can now sign in.";
        setNotice(message);
        setNoticeKind("success");
      } else {
        const response = await authApi.login({ email, password });

        if (typeof response?.token !== "string" || !response.token) {
          throw new Error(
            "Sign-in response did not include the expected access token.",
          );
        }

        const userId =
          (typeof response.userId === "string" && response.userId.trim()) ||
          (typeof response.userId === "number" &&
          Number.isFinite(response.userId)
            ? String(response.userId)
            : null);
        const role =
          typeof response.role === "string" && response.role.trim()
            ? response.role.trim()
            : null;
        // Only values returned by the sign-in response are kept; nothing is invented.
        setSession({
          accessToken: response.token,
          account: {
            userId,
            role,
            fullName: typeof response.name === "string" ? response.name : null,
            email: typeof response.email === "string" ? response.email : null,
          },
        });
        navigate(returnTo, { replace: true });
        return;
      }
    } catch (error) {
      if (error instanceof ApiError) {
        setNotice(error.message);
      } else if (error instanceof TypeError) {
        setNotice(
          "Unable to reach account services. Check your connection and try again.",
        );
      } else {
        setNotice(
          error instanceof Error
            ? error.message
            : "The request could not be completed. Try again.",
        );
      }
      setNoticeKind("error");
    } finally {
      setIsSubmitting(false);
    }
  }

  const title = isRegister ? "Create Account" : "Welcome Back";

  return (
    <section className="auth-page">
      <div className="auth-layout page-container">
        <aside className="auth-aside" aria-label="About ScholarSphere">
          <div className="auth-aside__content">
            <p className="eyebrow eyebrow--light">
              <span className="eyebrow-dot" />
              DIGITAL KNOWLEDGE PLATFORM
            </p>
            <h1>
              Knowledge.
              <br />
              <span>Connected.</span>
            </h1>
            <p>
              Explore learning resources and research. Support your academic
              goals with connected knowledge.
            </p>
            <div className="auth-aside__feature">
              <span aria-hidden="true">{isRegister ? "🎓" : "📚"}</span>
              <span>
                Academic resources. Research discovery.
              </span>
            </div>
          </div>
          <span className="auth-aside__footnote">
            ScholarSphere · Digital Knowledge Platform
          </span>
          <span className="auth-aside__decoration" aria-hidden="true" />
        </aside>

        <div className="auth-panel">
          <div className="auth-panel__top">
            <span>{isRegister ? "REGISTRATION" : "SIGN IN"}</span>
            <Link to="/library">Digital Library</Link>
          </div>
          <div className="auth-form-wrap">
            <p className="eyebrow">
              {isRegister ? "New account" : "Account access"}
            </p>
            <h2>{title}</h2>
            <p className="auth-intro">
              {isRegister
                ? "Join ScholarSphere."
                : "Sign in to continue."}
            </p>

            {redirectNotice && (
              <p className="auth-status-notice auth-status-notice--info" role="status">
                {redirectNotice}
              </p>
            )}

            <div className="auth-preview-note" role="note">
              <span aria-hidden="true">i</span>
              <p>
                Your sign-in is kept only in this browser tab. Refreshing the page
                signs you out.
              </p>
            </div>

            <form
              className="auth-form"
              noValidate
              onSubmit={handleSubmit}
              aria-busy={isSubmitting}
            >
              {isRegister && (
                <div className="auth-field">
                  <label htmlFor="fullName">Full name</label>
                  <input
                    className={errors.fullName ? "has-error" : ""}
                    id="fullName"
                    name="fullName"
                    type="text"
                    value={values.fullName}
                    onChange={updateField}
                    autoComplete="name"
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={errors.fullName ? "fullName-error" : undefined}
                    aria-required="true"
                  />
                  {errors.fullName && (
                    <p className="auth-field__error" id="fullName-error" role="alert">
                      {errors.fullName}
                    </p>
                  )}
                </div>
              )}

              <div className="auth-field">
                <label htmlFor="email">Email address</label>
                <input
                  className={errors.email ? "has-error" : ""}
                  id="email"
                  name="email"
                  type="email"
                  value={values.email}
                  onChange={updateField}
                  autoComplete="email"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "email-error" : undefined}
                  aria-required="true"
                />
                {errors.email && (
                  <p className="auth-field__error" id="email-error" role="alert">
                    {errors.email}
                  </p>
                )}
              </div>

              <PasswordField
                id="password"
                label="Password"
                value={values.password}
                onChange={updateField}
                autoComplete={isRegister ? "new-password" : "current-password"}
                error={errors.password}
                hint={isRegister ? "8+ characters, including a number." : undefined}
              />

              {isRegister && (
                <PasswordField
                  id="confirmPassword"
                  label="Confirm password"
                  value={values.confirmPassword}
                  onChange={updateField}
                  autoComplete="new-password"
                  error={errors.confirmPassword}
                />
              )}

              {notice && (
                <p
                  className={`auth-status-notice auth-status-notice--${noticeKind}`}
                  role={noticeKind === "error" ? "alert" : "status"}
                >
                  {notice}
                </p>
              )}

              <button
                className="button button--primary auth-submit"
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? isRegister
                    ? "Creating account…"
                    : "Signing in…"
                  : isRegister
                    ? "Create Account"
                    : "Sign In"}
                <span aria-hidden="true">→</span>
              </button>
            </form>

            <p className="auth-switch">
              {isRegister ? "Have an account?" : "New to ScholarSphere?"}{" "}
              <Link to={isRegister ? "/login" : "/register"} state={location.state}>
                {isRegister ? "Sign In" : "Create Account"}
              </Link>
            </p>
            <Link className="auth-home-link" to="/">
              <span aria-hidden="true">←</span> Back to ScholarSphere
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
