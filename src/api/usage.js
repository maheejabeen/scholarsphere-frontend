import { ContentApiError, requestJson } from "./content.js";

// Calls to the Usage Service (through the API Gateway).
// The server decides whose data is returned from the signed-in token; no user id is sent.

function toId(value) {
  return typeof value === "number" || typeof value === "string"
    ? String(value)
    : null;
}

function requireArray(payload, label) {
  if (!Array.isArray(payload)) {
    throw new ContentApiError(`The ${label} response has an unsupported format.`);
  }
  return payload;
}

export const usageApi = {
  /** The signed-in user's own reading history, newest first. */
  async getMyHistory(accessToken) {
    const rows = requireArray(
      await requestJson("/api/usage/me", accessToken),
      "reading history",
    );
    return rows
      .map((row) => ({
        id: toId(row.id),
        contentId: toId(row.contentId),
        action: typeof row.action === "string" ? row.action : "VIEW",
        timestamp: typeof row.timestamp === "string" ? row.timestamp : null,
      }))
      .filter((row) => row.contentId);
  },

  /** Real access counts per resource (no user information). */
  async getPopular(accessToken, limit = 10) {
    const rows = requireArray(
      await requestJson(`/api/usage/popular?limit=${limit}`, accessToken),
      "popular resources",
    );
    return rows
      .map((row) => ({
        contentId: toId(row.contentId),
        accessCount: typeof row.accessCount === "number" ? row.accessCount : 0,
      }))
      .filter((row) => row.contentId);
  },

  async getBookmarks(accessToken) {
    const rows = requireArray(
      await requestJson("/api/usage/bookmarks", accessToken),
      "bookmarks",
    );
    return rows
      .map((row) => ({
        contentId: toId(row.contentId),
        createdAt: typeof row.createdAt === "string" ? row.createdAt : null,
      }))
      .filter((row) => row.contentId);
  },

  async addBookmark(contentId, accessToken) {
    return requestJson("/api/usage/bookmarks", accessToken, {
      method: "POST",
      body: { contentId: Number(contentId) },
    });
  },

  async removeBookmark(contentId, accessToken) {
    return requestJson(
      `/api/usage/bookmarks/${encodeURIComponent(contentId)}`,
      accessToken,
      { method: "DELETE", allowEmpty: true },
    );
  },
};
