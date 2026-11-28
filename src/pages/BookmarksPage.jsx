import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ResourceRow from "../components/ResourceRow.jsx";
import { EmptyState, ErrorState, LoadingState, PageHeader } from "../components/StateBlocks.jsx";
import { usageApi } from "../api/usage.js";
import { useAuth } from "../auth/AuthContext.jsx";
import { useCatalog } from "../hooks/useCatalog.js";
import { formatDateTime } from "../utils/format.js";

/** My Bookmarks: saved on the server for the signed-in account only. */
export default function BookmarksPage() {
  const { accessToken } = useAuth();
  const catalog = useCatalog();
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ status: "loading", rows: [], message: "" });
  const [removing, setRemoving] = useState(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    setState({ status: "loading", rows: [], message: "" });
    usageApi
      .getBookmarks(accessToken)
      .then((rows) => active && setState({ status: "ready", rows, message: "" }))
      .catch((error) => active && setState({ status: "error", rows: [], message: error.message }));
    return () => {
      active = false;
    };
  }, [accessToken, attempt]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  async function remove(contentId) {
    setRemoving(contentId);
    setNotice("");
    try {
      await usageApi.removeBookmark(contentId, accessToken);
      setState((current) => ({ ...current, rows: current.rows.filter((row) => row.contentId !== contentId) }));
      setNotice("Bookmark removed.");
    } catch {
      setNotice("The bookmark could not be removed. Try again.");
    } finally {
      setRemoving(null);
    }
  }

  const byId = new Map(catalog.items.map((item) => [item.id, item]));

  return (
    <div className="bookmarks-page">
      <PageHeader
        eyebrow="My Learning"
        title="My Bookmarks"
        description="Resources you saved. Use the Bookmark button on any resource's details page to add it here."
      />
      <section className="page-container page-section">
        {notice && <p className="inline-notice" role="status">{notice}</p>}
        {state.status === "loading" && <LoadingState>Loading your bookmarks…</LoadingState>}
        {state.status === "error" && <ErrorState message={`Bookmarks are unavailable. ${state.message}`} onRetry={retry} />}
        {state.status === "ready" && state.rows.length === 0 && (
          <EmptyState icon="🔖" title="You have no bookmarks yet"
            action={<Link className="button button--primary" to="/library">Find resources</Link>} />
        )}
        {state.status === "ready" && state.rows.length > 0 && (
          <ul className="resource-list">
            {state.rows.map((row) => (
              <ResourceRow
                key={row.contentId}
                item={byId.get(row.contentId) || null}
                contentId={row.contentId}
                meta={`Saved ${formatDateTime(row.createdAt)}`}
                action={
                  <button
                    className="button button--light button--small"
                    type="button"
                    onClick={() => remove(row.contentId)}
                    disabled={removing === row.contentId}
                  >
                    {removing === row.contentId ? "Removing…" : "Remove"}
                  </button>
                }
              />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
