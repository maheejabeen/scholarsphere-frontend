import { Link } from "react-router-dom";
import ContentCard from "../components/ContentCard.jsx";
import { EmptyState, ErrorState, LoadingState, PageHeader } from "../components/StateBlocks.jsx";
import { featuredContentIds, topics } from "../data/catalogConfig.js";
import { useCatalog } from "../hooks/useCatalog.js";

/**
 * Featured Knowledge. Resources are featured manually by the project team
 * (list of ids in src/data/catalogConfig.js). No editorial review is claimed.
 */
export default function FeaturedPage() {
  const catalog = useCatalog();
  const featured = featuredContentIds
    .map((id) => catalog.items.find((item) => item.id === String(id)))
    .filter(Boolean);

  return (
    <div className="featured-page">
      <PageHeader
        eyebrow="Explore"
        title="Featured Knowledge"
        description="Resources highlighted by the ScholarSphere project team. Featuring is a manual choice by the team, not an editorial review or a quality rating."
      />
      <section className="page-container page-section">
        {catalog.status === "loading" && <LoadingState>Loading featured resources…</LoadingState>}
        {catalog.status === "error" && <ErrorState message={catalog.message} onRetry={catalog.retry} />}
        {catalog.status === "ready" && featured.length === 0 && (
          <EmptyState
            icon="⭐"
            title="Nothing has been featured yet"
            action={<Link className="button button--primary" to="/library">Browse the Digital Library</Link>}
          >
            The project team has not selected any resources to feature.
          </EmptyState>
        )}
        {featured.length > 0 && (
          <div className="content-grid">
            {featured.map((item) => (
              <ContentCard item={item} key={item.id} />
            ))}
          </div>
        )}

        <h2 className="section-title">Featured topics</h2>
        <div className="chip-list">
          {topics.map((topic) => (
            <Link key={topic.slug} className="chip" to={`/library?topic=${topic.slug}`}>
              <span aria-hidden="true">{topic.emoji}</span> {topic.label}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
