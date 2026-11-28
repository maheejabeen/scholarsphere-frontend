// Small shared building blocks for page headers and loading / empty / error states.

export function PageHeader({ eyebrow, title, description, children }) {
  return (
    <section className="page-header page-container">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1>{title}</h1>
      {description && <p className="page-header__description">{description}</p>}
      {children}
    </section>
  );
}

export function LoadingState({ children = "Loading…" }) {
  return (
    <p className="state-block state-block--loading" role="status">
      <span className="state-block__spinner" aria-hidden="true" />
      {children}
    </p>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="state-block state-block--error" role="alert">
      <p>{message || "Something went wrong. Please try again."}</p>
      {onRetry && (
        <button className="button button--light button--small" type="button" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon = "📭", title, children, action }) {
  return (
    <div className="state-block state-block--empty" role="status">
      <span className="state-block__icon" aria-hidden="true">{icon}</span>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}
