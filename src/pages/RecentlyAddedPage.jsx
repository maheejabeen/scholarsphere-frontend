import { Link } from "react-router-dom";
import ResourceRow from "../components/ResourceRow.jsx";
import { EmptyState, ErrorState, LoadingState, PageHeader } from "../components/StateBlocks.jsx";
import { useCatalog } from "../hooks/useCatalog.js";
import { formatDateTime } from "../utils/format.js";

/**
 * Recently Added, ordered by the date the server stored when each resource was created.
 * Resources added before dates were recorded are listed separately; no date is ever guessed.
 */
export default function RecentlyAddedPage() {
  const catalog = useCatalog();
  const dated = catalog.items
    .filter((item) => item.createdAt)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const undated = catalog.items.filter((item) => !item.createdAt);

  return (
    <div className="recent-page">
      <PageHeader
        eyebrow="Explore"
        title="Recently Added"
        description="Newest resources first, using the date the content service recorded when each resource was added. Preview samples are not included."
      />
      <section className="page-container page-section">
        {catalog.status === "loading" && <LoadingState>Loading resources…</LoadingState>}
        {catalog.status === "error" && <ErrorState message={catalog.message} onRetry={catalog.retry} />}
        {catalog.status === "ready" && catalog.items.length === 0 && (
          <EmptyState icon="🆕" title="No resources have been added yet"
            action={<Link className="button button--primary" to="/library">Go to the Digital Library</Link>} />
        )}
        {dated.length > 0 && (
          <ol className="resource-list">
            {dated.map((item) => (
              <ResourceRow key={item.id} item={item} meta={`Added ${formatDateTime(item.createdAt)}`} />
            ))}
          </ol>
        )}
        {undated.length > 0 && (
          <>
            <h2 className="section-title">Date not recorded</h2>
            <p className="section-note">
              These resources were added before ScholarSphere started recording dates, so their order is unknown.
            </p>
            <ul className="resource-list">
              {undated.map((item) => (
                <ResourceRow key={item.id} item={item} />
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}
