import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ResourceRow from "../components/ResourceRow.jsx";
import { EmptyState, ErrorState, LoadingState, PageHeader } from "../components/StateBlocks.jsx";
import { usageApi } from "../api/usage.js";
import { useAuth } from "../auth/AuthContext.jsx";
import { useCatalog } from "../hooks/useCatalog.js";

/** Popular Resources, ranked by real recorded access events from the Usage Service. */
export default function PopularPage() {
  const { accessToken } = useAuth();
  const catalog = useCatalog();
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ status: "loading", rows: [], message: "" });

  useEffect(() => {
    let active = true;
    setState({ status: "loading", rows: [], message: "" });
    usageApi
      .getPopular(accessToken, 10)
      .then((rows) => active && setState({ status: "ready", rows, message: "" }))
      .catch((error) => active && setState({ status: "error", rows: [], message: error.message }));
    return () => {
      active = false;
    };
  }, [accessToken, attempt]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);
  const byId = new Map(catalog.items.map((item) => [item.id, item]));

  return (
    <div className="popular-page">
      <PageHeader
        eyebrow="Explore"
        title="Popular Resources"
        description="Ranked by how many times resources were opened, counted from real access records. Counts include every signed-in reader; no individual reader is shown."
      />
      <section className="page-container page-section">
        {(state.status === "loading" || catalog.status === "loading") && <LoadingState>Loading popularity data…</LoadingState>}
        {state.status === "error" && (
          <ErrorState message={`Popularity data is unavailable. ${state.message}`} onRetry={retry} />
        )}
        {state.status === "ready" && state.rows.length === 0 && (
          <EmptyState icon="📈" title="No reading activity has been recorded yet"
            action={<Link className="button button--primary" to="/library">Browse resources</Link>}>
            Resources appear here after readers open them.
          </EmptyState>
        )}
        {state.status === "ready" && state.rows.length > 0 && catalog.status !== "loading" && (
          <ol className="resource-list">
            {state.rows.map((row, index) => (
              <ResourceRow
                key={row.contentId}
                rank={index + 1}
                item={byId.get(row.contentId) || null}
                contentId={row.contentId}
                meta={`Opened ${row.accessCount} time${row.accessCount === 1 ? "" : "s"}`}
              />
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
