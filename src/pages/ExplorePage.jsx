import { Link } from "react-router-dom";
import { ErrorState, LoadingState, PageHeader } from "../components/StateBlocks.jsx";
import { matchesTopic, topics } from "../data/catalogConfig.js";
import { libraryPreviewItems } from "../data/libraryPreviewItems.js";
import { useCatalog } from "../hooks/useCatalog.js";

/** Explore Topics: counts come from the real catalogue; preview samples are counted separately. */
export default function ExplorePage() {
  const catalog = useCatalog();

  return (
    <div className="explore-page">
      <PageHeader
        eyebrow="Explore"
        title="Explore Topics"
        description="Browse the catalogue by subject. Each topic opens the Digital Library filtered to that subject."
      />
      <section className="page-container page-section">
        {catalog.status === "loading" && <LoadingState>Counting resources…</LoadingState>}
        {catalog.status === "error" && (
          <ErrorState
            message="The content service could not be reached, so only preview-sample counts are shown."
            onRetry={catalog.retry}
          />
        )}
        <div className="topic-grid">
          {topics.map((topic) => {
            const live = catalog.items.filter((item) => matchesTopic(item, topic)).length;
            const preview = libraryPreviewItems.filter((item) => matchesTopic(item, topic)).length;
            return (
              <Link key={topic.slug} className="topic-card" to={`/library?topic=${topic.slug}`}>
                <span className="topic-card__emoji" aria-hidden="true">{topic.emoji}</span>
                <h2>{topic.label}</h2>
                <p className="topic-card__count">
                  {catalog.status === "ready"
                    ? live === 0
                      ? "No catalogue resources yet"
                      : `${live} catalogue resource${live === 1 ? "" : "s"}`
                    : "Catalogue count unavailable"}
                </p>
                {preview > 0 && <p className="topic-card__preview">{preview} preview sample{preview === 1 ? "" : "s"}</p>}
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
