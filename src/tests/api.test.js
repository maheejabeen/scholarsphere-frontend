import { afterEach, describe, expect, it, vi } from "vitest";
import { contentApi, setUnauthorizedHandler } from "../api/content.js";
import { usageApi } from "../api/usage.js";

// Each test fakes fetch with a response shaped exactly like the backend's real responses.
function mockFetch(status, body) {
  const fetchMock = vi.fn(async () => ({
    ok: status >= 200 && status < 300,
    status,
    text: async () => (body === undefined ? "" : JSON.stringify(body)),
  }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
  setUnauthorizedHandler(null);
});

describe("content API mapping (backend field names)", () => {
  it("maps author/accessLevel/subject/createdAt from the Content Service", async () => {
    mockFetch(200, [
      { id: 7, title: "T", author: "A", type: "Notes", description: "D", accessLevel: "PREMIUM", subject: "Data Science", createdAt: "2026-10-26T10:00:00" },
    ]);
    const [item] = await contentApi.getCatalog("token");
    expect(item).toMatchObject({ id: "7", creator: "A", accessType: "premium", subject: "Data Science", createdAt: "2026-10-26T10:00:00" });
  });

  it("uses 'Resource' when the backend has no type, instead of failing", async () => {
    mockFetch(200, [{ id: 1, title: "T", author: "A", type: null, accessLevel: "FREE" }]);
    const [item] = await contentApi.getCatalog("token");
    expect(item.type).toBe("Resource");
  });

  it("reads the access decision from the 'access' field", async () => {
    mockFetch(200, { contentId: 1, access: true, message: "Access granted (Free content)" });
    await expect(contentApi.checkAccess(1, "token")).resolves.toMatchObject({ allowed: true });
  });

  it("maps plan fields planName/durationDays", async () => {
    mockFetch(200, [{ id: 2, planName: "PREMIUM", description: "x", price: 499, durationDays: 30 }]);
    const [plan] = await contentApi.getPlans("token");
    expect(plan).toMatchObject({ name: "PREMIUM", duration: "30 days" });
  });

  it("reports whether opening a resource was recorded", async () => {
    const fetchMock = mockFetch(200, { contentId: 1, access: true, recorded: true });
    await expect(contentApi.openContent(1, "token")).resolves.toMatchObject({ allowed: true, recorded: true });
    expect(fetchMock.mock.calls[0][1].method).toBe("POST");
  });
});

describe("session expiry", () => {
  it("calls the unauthorized handler when a signed-in request gets 401", async () => {
    const handler = vi.fn();
    setUnauthorizedHandler(handler);
    mockFetch(401);
    await expect(contentApi.getCatalog("expired-token")).rejects.toThrow();
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("does not treat a signed-out 401 as an expired session", async () => {
    const handler = vi.fn();
    setUnauthorizedHandler(handler);
    mockFetch(401);
    await expect(contentApi.getCatalog(null)).rejects.toThrow();
    expect(handler).not.toHaveBeenCalled();
  });
});

describe("usage API", () => {
  it("never sends a user id: the server takes it from the token", async () => {
    const fetchMock = mockFetch(201, { id: 1, userId: 7, contentId: 42, createdAt: "2026-10-26T10:00:00" });
    await usageApi.addBookmark("42", "token");
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toMatch(/\/api\/usage\/bookmarks$/);
    expect(JSON.parse(options.body)).toEqual({ contentId: 42 });
    expect(options.headers.Authorization).toBe("Bearer token");
  });

  it("accepts the empty 204 response when removing a bookmark", async () => {
    mockFetch(204);
    await expect(usageApi.removeBookmark("42", "token")).resolves.toBeNull();
  });

  it("parses popularity rows", async () => {
    mockFetch(200, [{ contentId: 42, accessCount: 5 }]);
    await expect(usageApi.getPopular("token")).resolves.toEqual([{ contentId: "42", accessCount: 5 }]);
  });
});
