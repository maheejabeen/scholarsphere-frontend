import { useCallback, useEffect, useState } from "react";
import { contentApi, ContentApiError } from "../api/content.js";
import { useAuth } from "../auth/AuthContext.jsx";

const COVERS = ["indigo", "mint", "peach", "blue", "violet", "gold"];

/** Adds display-only fields (cover colour, mark) to resources returned by the backend. */
export function decorateBackendItems(items) {
  return items.map((item, index) => ({
    ...item,
    source: "backend",
    cover: COVERS[index % COVERS.length],
    mark: item.type.slice(0, 2).toUpperCase(),
  }));
}

/**
 * Loads the real catalogue from the Content Service.
 * status: "loading" | "ready" | "error"
 */
export function useCatalog() {
  const { accessToken } = useAuth();
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ status: "loading", items: [], message: "" });

  useEffect(() => {
    let active = true;
    setState({ status: "loading", items: [], message: "" });
    contentApi
      .getCatalog(accessToken)
      .then((items) => {
        if (active) {
          setState({ status: "ready", items: decorateBackendItems(items), message: "" });
        }
      })
      .catch((error) => {
        if (active) {
          setState({
            status: "error",
            items: [],
            message: error instanceof Error ? error.message : "The catalogue is unavailable.",
            errorStatus: error instanceof ContentApiError ? error.status : null,
          });
        }
      });
    return () => {
      active = false;
    };
  }, [accessToken, attempt]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);
  return { ...state, retry };
}
