import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import ContentCard from "./ContentCard.jsx";
import { ErrorState, LoadingState } from "./StateBlocks.jsx";
import { accessFailureState, accessReasonState, contentApi } from "../api/content.js";
import { useAuth } from "../auth/AuthContext.jsx";
import { useCatalog } from "../hooks/useCatalog.js";
import { libraryPreviewItems } from "../data/libraryPreviewItems.js";
import {
  matchesTopic,
  normaliseType,
  resourceTypes,
  topics,
} from "../data/catalogConfig.js";

const PAGE_SIZE = 12;

const SORTS = [
  { value: "default", label: "Catalogue order" },
  { value: "newest", label: "Newest added first" },
  { value: "title-asc", label: "Title A–Z" },
  { value: "title-desc", label: "Title Z–A" },
];

function SearchIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      <circle cx="8.8" cy="8.8" r="5.8" stroke="currentColor" strokeWidth="1.7" />
      <path d="m13.2 13.2 4 4" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

function sortItems(items, sort) {
  const copy = [...items];
  if (sort === "title-asc") {
    copy.sort((a, b) => a.title.localeCompare(b.title));
  } else if (sort === "title-desc") {
    copy.sort((a, b) => b.title.localeCompare(a.title));
  } else if (sort === "newest") {
    // Only real resources have a creation date; everything without one keeps its order at the end.
    copy.sort((a, b) => {
      if (a.createdAt && b.createdAt) {
        return b.createdAt.localeCompare(a.createdAt);
      }
      if (a.createdAt) return -1;
      if (b.createdAt) return 1;
      return 0;
    });
  }
  return copy;
}

/**
 * The one catalogue used by All Resources and every resource-type page.
 * Search, access tier, topic and sort are kept in the address bar, so results can be linked.
 */
export default function CatalogView({ fixedType = null }) {
  const { accessToken } = useAuth();
  const catalog = useCatalog();
  const [params, setParams] = useSearchParams();
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [accessStates, setAccessStates] = useState({});

  const query = params.get("q") || "";
  const access = params.get("access") || "all";
  const sort = params.get("sort") || "default";
  const typeSlug = fixedType ? fixedType.slug : params.get("type") || "all";
  const topicSlug = params.get("topic") || "";
  const selectedType = resourceTypes.find((type) => type.slug === typeSlug) || null;
  const selectedTopic = topics.find((topic) => topic.slug === topicSlug) || null;

  function updateParam(key, value, defaultValue) {
    const next = new URLSearchParams(params);
    if (!value || value === defaultValue) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setParams(next, { replace: true });
  }

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [query, access, sort, typeSlug, topicSlug]);

  // Access is decided by the backend for every real resource shown.
  useEffect(() => {
    let active = true;
    if (catalog.status !== "ready" || catalog.items.length === 0 || !accessToken) {
      setAccessStates({});
      return () => {
        active = false;
      };
    }
    setAccessStates(Object.fromEntries(catalog.items.map((item) => [item.id, { status: "checking" }])));
    catalog.items.forEach((item) => {
      contentApi
        .checkAccess(item.id, accessToken)
        .then((decision) => {
          if (active) {
            setAccessStates((current) => ({
              ...current,
              [item.id]: {
                status: decision.allowed ? "allowed" : accessReasonState(decision.reason),
                reason: decision.reason,
              },
            }));
          }
        })
        .catch((error) => {
          if (active) {
            setAccessStates((current) => ({ ...current, [item.id]: accessFailureState(error) }));
          }
        });
    });
    return () => {
      active = false;
    };
  }, [accessToken, catalog.items, catalog.status]);

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const all = [...(catalog.status === "ready" ? catalog.items : []), ...libraryPreviewItems];
    const matches = all.filter((item) => {
      const matchesQuery =
        !normalizedQuery ||
        [item.title, item.type, item.creator, item.description, item.subject, ...(item.topics || [])]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery);
      const matchesType = !selectedType || normaliseType(item.type) === selectedType.match;
      const matchesAccess = access === "all" || item.accessType === access;
      const matchesSelectedTopic = !selectedTopic || matchesTopic(item, selectedTopic);
      return matchesQuery && matchesType && matchesAccess && matchesSelectedTopic;
    });
    return sortItems(matches, sort);
  }, [catalog.items, catalog.status, query, selectedType, access, selectedTopic, sort]);

  const liveCount = filtered.filter((item) => item.source === "backend").length;
  const previewCount = filtered.length - liveCount;
  const visible = filtered.slice(0, visibleCount);
  const hasFilters = query || access !== "all" || topicSlug || (!fixedType && typeSlug !== "all") || sort !== "default";

  return (
    <section className="library-content page-container" aria-label="Resource catalogue">
      <div className="preview-notice" role="note">
        <span className="preview-notice__icon" aria-hidden="true">i</span>
        <p>
          <strong>Cards marked “UI PREVIEW” are labelled demonstration samples, not real publications.</strong>{" "}
          Resources from the ScholarSphere content service are marked “CONTENT API”. Access to them is
          decided by the server, not by these labels.
        </p>
      </div>

      {catalog.status === "loading" && <LoadingState>Loading resources…</LoadingState>}
      {catalog.status === "error" && (
        <ErrorState
          message={`The content service could not be reached, so only preview samples are shown. ${catalog.message}`}
          onRetry={catalog.retry}
        />
      )}

      <div className="library-toolbar">
        <div className="library-search">
          <label className="visually-hidden" htmlFor="library-search">Search resources</label>
          <SearchIcon />
          <input
            id="library-search"
            type="search"
            value={query}
            onChange={(event) => updateParam("q", event.target.value, "")}
            placeholder="Search title, author, subject…"
          />
        </div>
        {!fixedType && (
          <label className="access-filter">
            <span>Type</span>
            <select value={typeSlug} onChange={(event) => updateParam("type", event.target.value, "all")}>
              <option value="all">All types</option>
              {resourceTypes.map((type) => (
                <option key={type.slug} value={type.slug}>{type.label}</option>
              ))}
            </select>
          </label>
        )}
        <label className="access-filter">
          <span>Access</span>
          <select value={access} onChange={(event) => updateParam("access", event.target.value, "all")}>
            <option value="all">All tiers</option>
            <option value="free">Free</option>
            <option value="premium">Premium</option>
          </select>
        </label>
        <label className="access-filter">
          <span>Sort</span>
          <select value={sort} onChange={(event) => updateParam("sort", event.target.value, "default")}>
            {SORTS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </label>
      </div>

      {selectedTopic && (
        <p className="active-filter">
          Topic: <strong>{selectedTopic.label}</strong>
          <button type="button" onClick={() => updateParam("topic", "", "")} aria-label="Remove topic filter">
            ✕
          </button>
        </p>
      )}

      <div className="results-heading">
        <div>
          <h2>Resources</h2>
          <p aria-live="polite">
            {liveCount} from the content service · {previewCount} preview samples
          </p>
        </div>
        {hasFilters && (
          <button
            className="clear-filters"
            type="button"
            onClick={() => setParams(new URLSearchParams(), { replace: true })}
          >
            Clear filters
          </button>
        )}
      </div>

      {filtered.length > 0 ? (
        <>
          <div className="content-grid">
            {visible.map((item) => (
              <ContentCard
                item={item}
                accessState={accessStates[item.id]}
                key={`${item.source || "preview"}-${item.id}`}
              />
            ))}
          </div>
          {visibleCount < filtered.length && (
            <div className="load-more">
              <button
                className="button button--light"
                type="button"
                onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
              >
                Show more ({filtered.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="library-empty" role="status">
          <span className="library-empty__icon" aria-hidden="true">⌕</span>
          <h2>No matching resources</h2>
          <p>
            {fixedType
              ? `No ${fixedType.label.toLowerCase()} match these filters yet.`
              : "Try another search or clear the filters."}
          </p>
          {hasFilters ? (
            <button
              className="button button--primary"
              type="button"
              onClick={() => setParams(new URLSearchParams(), { replace: true })}
            >
              Clear filters
            </button>
          ) : (
            <Link className="button button--primary" to="/library">Browse all resources</Link>
          )}
        </div>
      )}
    </section>
  );
}
