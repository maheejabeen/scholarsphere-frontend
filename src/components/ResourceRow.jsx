import { Link } from "react-router-dom";

/**
 * One compact line for list pages (bookmarks, history, popular, recently added).
 * `item` is a real catalogue resource, or null when the resource is no longer in the catalogue.
 */
export default function ResourceRow({ item, contentId, meta, action, rank }) {
  return (
    <li className="resource-row">
      {rank !== undefined && <span className="resource-row__rank" aria-hidden="true">{rank}</span>}
      <div className="resource-row__main">
        {item ? (
          <>
            <Link className="resource-row__title" to={`/library/content/${encodeURIComponent(item.id)}`}>
              {item.title}
            </Link>
            <p className="resource-row__sub">
              {item.type} · {item.creator}
              <span className={`access-badge access-badge--${item.accessType}`}>
                {item.accessType === "premium" ? "Premium" : "Free"}
              </span>
            </p>
          </>
        ) : (
          <>
            <span className="resource-row__title resource-row__title--missing">
              Resource no longer in the catalogue
            </span>
            <p className="resource-row__sub">Resource ID {contentId}</p>
          </>
        )}
        {meta && <p className="resource-row__meta">{meta}</p>}
      </div>
      {action && <div className="resource-row__action">{action}</div>}
    </li>
  );
}
