import { Link } from "react-router-dom";
import CatalogView from "../components/CatalogView.jsx";
import { PageHeader } from "../components/StateBlocks.jsx";
import { resourceTypes } from "../data/catalogConfig.js";

/**
 * Digital Library. With no `type` prop it shows all resources; with a type
 * (books, journals, research papers, learning resources) it reuses the same catalogue.
 */
export default function LibraryPage({ typeSlug = null }) {
  const fixedType = resourceTypes.find((type) => type.slug === typeSlug) || null;

  return (
    <div className="library-page">
      <PageHeader
        eyebrow="Digital Library"
        title={fixedType ? fixedType.label : "All Resources"}
        description={
          fixedType
            ? fixedType.description
            : "Search and filter every digital resource in the ScholarSphere catalogue."
        }
      >
        <nav className="type-tabs" aria-label="Resource types">
          <Link className={`type-tab${!fixedType ? " is-selected" : ""}`} to="/library">All</Link>
          {resourceTypes.map((type) => (
            <Link
              key={type.slug}
              className={`type-tab${fixedType?.slug === type.slug ? " is-selected" : ""}`}
              to={`/library/${type.slug}`}
              aria-current={fixedType?.slug === type.slug ? "page" : undefined}
            >
              {type.label}
            </Link>
          ))}
        </nav>
      </PageHeader>
      <CatalogView key={fixedType?.slug || "all"} fixedType={fixedType} />
    </div>
  );
}
