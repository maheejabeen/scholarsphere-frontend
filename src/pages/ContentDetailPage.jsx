import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  accessFailureState,
  accessReasonState,
  contentApi,
  ContentApiError,
} from "../api/content.js";
import { useAuth } from "../auth/AuthContext.jsx";
import { usageApi } from "../api/usage.js";
import { formatDateTime } from "../utils/format.js";
import { decorateBackendItems } from "../hooks/useCatalog.js";
import { libraryPreviewItems } from "../data/libraryPreviewItems.js";

function AccessNotice({ item, state, onRetry }) {
  if (state.status === "checking") {
    return <p className="resource-access-notice" role="status">Checking access…</p>;
  }
  if (state.status === "allowed") {
    return (
      <p className="resource-access-notice" role="status">
        ✅ The server granted you access to this resource.
      </p>
    );
  }
  if (state.status === "unauthenticated") {
    return (
      <div className="resource-access-notice" role="status">
        <p>Sign in to request an access decision.</p>
        <Link className="button button--primary" to="/login">Sign In</Link>
      </div>
    );
  }
  if (state.status === "expired" || state.status === "subscription_required") {
    return (
      <div className="resource-access-notice" role="status">
        <p>
          {state.status === "expired"
            ? "The backend reports that the subscription has expired."
            : "The backend reports that an active subscription is required."}
        </p>
        {item.accessType === "premium" && (
          <Link className="button button--primary" to="/subscription/plans">
            View Plans
          </Link>
        )}
      </div>
    );
  }
  if (state.status === "denied") {
    return (
      <div className="resource-access-notice" role="alert">
        <p>
          {item.accessType === "premium"
            ? "Access was denied. Premium resources require an active subscription when the backend denies access."
            : "Access was denied by the backend."}
        </p>
        {item.accessType === "premium" && (
          <Link className="button button--primary" to="/subscription/plans">
            View Plans
          </Link>
        )}
      </div>
    );
  }
  return (
    <div className="resource-access-notice resource-access-notice--error" role="alert">
      <p>{state.message || "Access could not be verified. No access is granted."}</p>
      <button className="button button--primary" type="button" onClick={onRetry}>
        Try Again
      </button>
    </div>
  );
}

/** Bookmark and open actions for a real resource. Both are checked and stored by the backend. */
function ResourceActions({ item, accessAllowed }) {
  const { accessToken } = useAuth();
  const [bookmark, setBookmark] = useState({ status: "loading", saved: false, message: "" });
  const [opened, setOpened] = useState({ status: "idle", message: "" });

  useEffect(() => {
    let active = true;
    usageApi
      .getBookmarks(accessToken)
      .then((rows) => {
        if (active) {
          setBookmark({ status: "ready", saved: rows.some((row) => row.contentId === item.id), message: "" });
        }
      })
      .catch(() => {
        if (active) {
          setBookmark({ status: "unavailable", saved: false, message: "Bookmarks are unavailable right now." });
        }
      });
    return () => {
      active = false;
    };
  }, [accessToken, item.id]);

  async function toggleBookmark() {
    const wasSaved = bookmark.saved;
    setBookmark({ status: "saving", saved: wasSaved, message: "" });
    try {
      if (wasSaved) {
        await usageApi.removeBookmark(item.id, accessToken);
      } else {
        await usageApi.addBookmark(item.id, accessToken);
      }
      setBookmark({ status: "ready", saved: !wasSaved, message: wasSaved ? "Removed from your bookmarks." : "Saved to your bookmarks." });
    } catch {
      setBookmark({ status: "ready", saved: wasSaved, message: "The bookmark could not be changed. Try again." });
    }
  }

  async function openResource() {
    setOpened({ status: "opening", message: "" });
    try {
      const result = await contentApi.openContent(item.id, accessToken);
      setOpened({
        status: result.allowed ? "opened" : "denied",
        message: result.recorded
          ? "Opened. This visit was added to your Reading History."
          : "Opened, but the visit could not be added to your Reading History right now.",
      });
    } catch (error) {
      setOpened({ status: "error", message: error instanceof Error ? error.message : "The resource could not be opened." });
    }
  }

  return (
    <div className="resource-actions">
      <div className="resource-actions__buttons">
        {accessAllowed && (
          <button className="button button--primary" type="button" onClick={openResource} disabled={opened.status === "opening"}>
            {opened.status === "opening" ? "Opening…" : "📖 Open resource"}
          </button>
        )}
        <button
          className="button button--light"
          type="button"
          onClick={toggleBookmark}
          disabled={bookmark.status !== "ready"}
          aria-pressed={bookmark.saved}
        >
          {bookmark.status === "loading"
            ? "Checking bookmark…"
            : bookmark.status === "saving"
              ? "Saving…"
              : bookmark.saved
                ? "★ Bookmarked"
                : "☆ Bookmark"}
        </button>
      </div>
      {bookmark.message && <p className="resource-actions__note" role="status">{bookmark.message}</p>}
      {opened.status === "opened" && (
        <section className="resource-reader" aria-labelledby="resource-reader-title">
          <h3 id="resource-reader-title">Resource content</h3>
          {item.description ? <p>{item.description}</p> : <p>No description has been provided for this resource.</p>}
          <p className="resource-reader__notice">
            No full-text file or PDF is attached to this resource in the current version, so only the
            details above are available.
          </p>
          <p className="resource-actions__note" role="status">{opened.message}</p>
        </section>
      )}
      {(opened.status === "error" || opened.status === "denied") && (
        <p className="resource-actions__note resource-actions__note--error" role="alert">
          {opened.status === "denied" ? "Access was not granted." : opened.message}
        </p>
      )}
    </div>
  );
}

function PreviewDetail({ item }) {
  return (
    <article className="content-detail page-container">
      <Link className="back-link" to="/library">
        <span aria-hidden="true">←</span> Back to Library
      </Link>
      <div className="content-detail__layout">
        <div className={`content-detail__cover content-cover--${item.cover}`}>
          <span className="content-cover__type">{item.type}</span>
          <span className="content-cover__mark" aria-hidden="true">
            {item.mark}
          </span>
          <span className="content-cover__brand">SCHOLARSPHERE · UI PREVIEW</span>
        </div>
        <div className="content-detail__main">
          <p className="eyebrow">UI preview</p>
          <div className="content-card__meta">
            <span>{item.type}</span>
            <span className={`access-badge access-badge--${item.accessType}`}>
              {item.access}
            </span>
          </div>
          <h1>Resource Details</h1>
          <h2 className="content-detail__title">{item.title}</h2>
          <p className="content-detail__creator">{item.creator}</p>
          <p className="content-detail__description">{item.description}</p>
          <dl className="content-detail__facts">
            <div><dt>Record</dt><dd>{item.year}</dd></div>
            <div><dt>Reading estimate</dt><dd>{item.readTime}</dd></div>
            <div><dt>Resource type</dt><dd>{item.type}</dd></div>
          </dl>
          <div className="topic-list" aria-label="Sample topics">
            {item.topics.map((topic) => <span key={topic}>{topic}</span>)}
          </div>
          <div className="detail-preview-note" role="note">
            <strong>Preview sample—not a real publication.</strong>
            <span>Sample data only. No full text or access decision is provided.</span>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function ContentDetailPage({ source = "preview" }) {
  const { contentId } = useParams();
  const { accessToken } = useAuth();
  const previewItem = libraryPreviewItems.find(
    (entry) => entry.id === contentId,
  );
  const [state, setState] = useState({ status: "loading", item: null });

  useEffect(() => {
    let active = true;
    if (source !== "backend") {
      setState(
        previewItem
          ? { status: "preview", item: previewItem }
          : { status: "not_found", item: null },
      );
      return () => {
        active = false;
      };
    }

    setState({ status: "loading", item: null });
    contentApi
      .getContent(contentId, accessToken)
      .then((loaded) => decorateBackendItems([loaded])[0])
      .then(async (item) => {
        if (!active) {
          return;
        }
        if (!accessToken) {
          setState({
            status: "unauthenticated",
            item,
            message: "Sign in to request an access decision.",
          });
          return;
        }

        setState({ status: "checking", item });
        try {
          const decision = await contentApi.checkAccess(contentId, accessToken);
          if (active) {
            setState({
              status: decision.allowed
                ? "allowed"
                : accessReasonState(decision.reason),
              item,
              message: decision.reason,
            });
          }
        } catch (error) {
          if (active) {
            setState({ ...accessFailureState(error), item });
          }
        }
      })
      .catch((error) => {
        if (active) {
          setState({
            status:
              error instanceof ContentApiError && error.status === 401
                ? "unauthenticated"
                : error instanceof ContentApiError && error.status === 404
                  ? "not_found"
                  : "error",
            item: null,
            message:
              error instanceof Error
                ? error.message
                : "The resource is unavailable.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [accessToken, contentId, previewItem, source]);

  function retryAccess() {
    setState({ status: "checking", item: state.item });
    contentApi
      .checkAccess(contentId, accessToken)
      .then((decision) => {
        setState({
          status: decision.allowed
            ? "allowed"
            : accessReasonState(decision.reason),
          item: state.item,
          message: decision.reason,
        });
      })
      .catch((error) => {
        setState({ ...accessFailureState(error), item: state.item });
      });
  }

  if (state.status === "loading") {
    return <p className="resource-loading page-container" role="status">Loading resource…</p>;
  }
  if (state.status === "error") {
    return (
      <section className="not-found page-container" role="alert">
        <h1>Resource unavailable.</h1>
        <p className="body-copy">{state.message}</p>
        <Link className="button button--primary" to="/library">Back to Library</Link>
      </section>
    );
  }
  if (state.status === "unauthenticated" && !state.item) {
    return (
      <section className="not-found page-container" role="status">
        <p className="eyebrow">Account access</p>
        <h1>Sign in to view this resource.</h1>
        <p className="body-copy">{state.message}</p>
        <Link className="button button--primary" to="/login">Sign In</Link>
      </section>
    );
  }
  if (state.status === "not_found" || !state.item) {
    return (
      <section className="not-found page-container" aria-labelledby="content-not-found">
        <p className="eyebrow">Resource unavailable</p>
        <h1 id="content-not-found">Resource not found.</h1>
        <p className="body-copy">
          This resource is not available in the selected collection.
        </p>
        <Link className="button button--primary" to="/library">
          Back to Library
        </Link>
      </section>
    );
  }

  if (state.status === "preview") {
    return <PreviewDetail item={state.item} />;
  }

  const item = state.item;
  return (
    <article className="content-detail page-container">
      <Link className="back-link" to="/library">
        <span aria-hidden="true">←</span> Back to Library
      </Link>
      <div className="content-detail__layout">
        <div className={`content-detail__cover content-cover--${item.cover}`}>
          <span className="content-cover__type">{item.type}</span>
          <span className="content-cover__mark" aria-hidden="true">
            {item.mark}
          </span>
          <span className="content-cover__brand">
            SCHOLARSPHERE · CONTENT API
          </span>
        </div>
        <div className="content-detail__main">
          <p className="eyebrow">Live resource metadata</p>
          <div className="content-card__meta">
            <span>{item.type}</span>
            <span className={`access-badge access-badge--${item.accessType}`}>
              {item.accessType === "premium" ? "Premium Access" : "Free Access"}
            </span>
          </div>
          <h1>Resource Details</h1>
          <h2 className="content-detail__title">{item.title}</h2>
          <p className="content-detail__creator">{item.creator}</p>
          {item.description && (
            <p className="content-detail__description">{item.description}</p>
          )}
          <dl className="content-detail__facts">
            <div>
              <dt>Resource type</dt>
              <dd>{item.type}</dd>
            </div>
            {item.year && <div><dt>Year</dt><dd>{item.year}</dd></div>}
            <div><dt>Subject</dt><dd>{item.subject || "Not provided"}</dd></div>
            <div>
              <dt>Added to catalogue</dt>
              <dd>{item.createdAt ? formatDateTime(item.createdAt) : "Date not recorded"}</dd>
            </div>
          </dl>
          {item.topics.length > 0 && <div className="topic-list" aria-label="Resource topics">
            {item.topics.map((topic) => (
              <span key={topic}>{topic}</span>
            ))}
          </div>}
          <AccessNotice
            item={item}
            state={state}
            onRetry={retryAccess}
          />
          {accessToken && <ResourceActions item={item} accessAllowed={state.status === "allowed"} />}
        </div>
      </div>
    </article>
  );
}
