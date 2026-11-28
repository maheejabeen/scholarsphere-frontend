import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ResourceRow from "../components/ResourceRow.jsx";
import { EmptyState, ErrorState, LoadingState, PageHeader } from "../components/StateBlocks.jsx";
import { usageApi } from "../api/usage.js";
import { useAuth } from "../auth/AuthContext.jsx";
import { useCatalog } from "../hooks/useCatalog.js";
import { formatDateTime } from "../utils/format.js";

const ACTION_LABELS = { VIEW: "Opened" };

/**
 * Reading History: the signed-in user's own access records from the Usage Service.
 * A record is created only when the server grants access and the user opens a resource.
 * Reading progress is not tracked, so none is shown.
 */
export default function ReadingHistoryPage() {
  const { accessToken } = useAuth();
  const catalog = useCatalog();
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ status: "loading", rows: [], message: "" });

  useEffect(() => {
    let active = true;
    setState({ status: "loading", rows: [], message: "" });
    usageApi
      .getMyHistory(accessToken)
      .then((rows) => active && setState({ status: "ready", rows, message: "" }))
      .catch((error) => active && setState({ status: "error", rows: [], message: error.message }));
    return () => {
      active = false;
    };
  }, [accessToken, attempt]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);
  const byId = new Map(catalog.items.map((item) => [item.id, item]));

  return (
    <div className="history-page">
      <PageHeader
        eyebrow="My Learning"
        title="Reading History"
        description="Resources you opened, newest first. Only you can see your history. Reading progress is not tracked."
      />
      <section className="page-container page-section">
        {state.status === "loading" && <LoadingState>Loading your history…</LoadingState>}
        {state.status === "error" && <ErrorState message={`Reading history is unavailable. ${state.message}`} onRetry={retry} />}
        {state.status === "ready" && state.rows.length === 0 && (
          <EmptyState icon="🕘" title="No reading history yet"
            action={<Link className="button button--primary" to="/library">Browse resources</Link>}>
            Open a resource from its details page and it will appear here.
          </EmptyState>
        )}
        {state.status === "ready" && state.rows.length > 0 && (
          <ol className="resource-list">
            {state.rows.map((row) => (
              <ResourceRow
                key={row.id || `${row.contentId}-${row.timestamp}`}
                item={byId.get(row.contentId) || null}
                contentId={row.contentId}
                meta={`${ACTION_LABELS[row.action] || row.action} · ${formatDateTime(row.timestamp)}`}
              />
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
