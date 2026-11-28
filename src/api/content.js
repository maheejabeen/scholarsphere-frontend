import { API_BASE_URL } from "./auth.js";

export class ContentApiError extends Error {
  constructor(message, status = null, reason = "") {
    super(message);
    this.name = "ContentApiError";
    this.status = status;
    this.reason = reason;
  }
}

// Called when the server rejects a signed-in request with 401 (expired or invalid token).
// AuthProvider registers it to clear the in-memory session and send the user to Sign In.
let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export async function requestJson(
  path,
  accessToken,
  { method = "GET", body, allowEmpty = false } = {},
) {
  const headers = { Accept: "application/json" };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new ContentApiError(
        "Unable to reach content services. Check your connection and try again.",
      );
    }
    throw error;
  }

  const responseText = await response.text();
  let payload = null;
  if (responseText) {
    try {
      payload = JSON.parse(responseText);
    } catch (error) {
      if (!(error instanceof SyntaxError)) {
        throw error;
      }
      throw new ContentApiError(
        "Content services returned an unreadable response.",
        response.status,
      );
    }
  }

  if (!response.ok) {
    if (response.status === 401 && accessToken && unauthorizedHandler) {
      unauthorizedHandler();
    }
    const reason =
      typeof payload?.message === "string"
        ? payload.message
        : typeof payload?.reason === "string"
        ? payload.reason
        : typeof payload?.code === "string"
          ? payload.code
          : typeof payload?.status === "string"
            ? payload.status
            : "";
    throw new ContentApiError(
      response.status === 401
        ? "Authentication is required for this request."
        : response.status === 403
          ? "The service denied this request."
          : response.status >= 500
            ? "Content services are temporarily unavailable."
            : `Content request unsuccessful (HTTP ${response.status}).`,
      response.status,
      reason,
    );
  }

  if (payload === null) {
    if (allowEmpty) {
      return null;
    }
    throw new ContentApiError(
      "Content services returned an empty response.",
      response.status,
    );
  }

  return payload;
}

function requireObject(value, label) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new ContentApiError(`The ${label} response has an unsupported format.`);
  }
  return value;
}

function requireString(value, field, label) {
  if (typeof value !== "string" || !value.trim()) {
    throw new ContentApiError(
      `The ${label} response is missing a valid ${field}.`,
    );
  }
  return value.trim();
}

function requireIdentifier(value, label) {
  if (
    (typeof value !== "string" && typeof value !== "number") ||
    !String(value).trim()
  ) {
    throw new ContentApiError(`The ${label} response is missing a valid id.`);
  }
  return String(value).trim();
}

function normalizeContent(item) {
  const label = "content";
  requireObject(item, label);
  const accessType = requireString(
    item.accessLevel ?? item.accessType,
    "accessLevel",
    label,
  )
    .toUpperCase();
  if (accessType !== "FREE" && accessType !== "PREMIUM") {
    throw new ContentApiError(
      "The content response has an unsupported accessType.",
    );
  }

  return {
    id: requireIdentifier(item.id, label),
    title: requireString(item.title, "title", label),
    type:
      typeof item.type === "string" && item.type.trim()
        ? item.type.trim()
        : "Resource",
    creator:
      typeof (item.author ?? item.creator) === "string" &&
      (item.author ?? item.creator).trim()
        ? (item.author ?? item.creator).trim()
        : "Creator not provided",
    description:
      typeof item.description === "string" ? item.description : "",
    accessType: accessType.toLowerCase(),
    year:
      typeof item.year === "string" || typeof item.year === "number"
        ? String(item.year)
        : "",
    subject:
      typeof item.subject === "string" && item.subject.trim()
        ? item.subject.trim()
        : "",
    createdAt:
      typeof item.createdAt === "string" && item.createdAt.trim()
        ? item.createdAt.trim()
        : null,
    topics: Array.isArray(item.topics)
      ? item.topics.filter((topic) => typeof topic === "string")
      : typeof item.subject === "string" && item.subject.trim()
        ? [item.subject.trim()]
        : [],
  };
}

function normalizeSubscription(payload) {
  const subscription = requireObject(payload, "subscription");
  const status = requireString(subscription.status, "status", "subscription");
  return {
    status,
    planName:
      typeof (subscription.plan ?? subscription.planName) === "string" &&
      (subscription.plan ?? subscription.planName).trim()
        ? (subscription.plan ?? subscription.planName).trim()
        : null,
    startDate:
      typeof subscription.startDate === "string" &&
      subscription.startDate.trim()
        ? subscription.startDate.trim()
        : null,
    expiryDate:
      typeof (subscription.endDate ?? subscription.expiryDate) === "string" &&
      (subscription.endDate ?? subscription.expiryDate).trim()
        ? (subscription.endDate ?? subscription.expiryDate).trim()
        : null,
    active:
      typeof (subscription.isActive ?? subscription.active) === "boolean"
        ? (subscription.isActive ?? subscription.active)
        : null,
  };
}

function normalizePlans(payload) {
  if (!Array.isArray(payload)) {
    throw new ContentApiError("The subscription plans response has an unsupported format.");
  }

  return payload.map((plan) => {
    requireObject(plan, "subscription plan");
    const normalized = {
      id: requireIdentifier(plan.id, "subscription plan"),
      name: requireString(
        plan.planName ?? plan.name,
        "planName",
        "subscription plan",
      ),
      description:
        typeof plan.description === "string" ? plan.description : "",
      price:
        typeof plan.price === "string" || typeof plan.price === "number"
          ? String(plan.price)
          : null,
      duration:
        typeof plan.durationDays === "number"
          ? `${plan.durationDays} days`
          : typeof plan.duration === "string" || typeof plan.duration === "number"
          ? String(plan.duration)
          : null,
      benefits: Array.isArray(plan.benefits)
        ? plan.benefits.filter((benefit) => typeof benefit === "string")
        : Array.isArray(plan.features)
          ? plan.features.filter((feature) => typeof feature === "string")
        : [],
    };
    return normalized;
  });
}

export const contentApi = {
  async getCatalog(accessToken) {
    const payload = await requestJson("/api/content", accessToken);
    if (!Array.isArray(payload)) {
      throw new ContentApiError("The content catalog response has an unsupported format.");
    }
    return payload.map(normalizeContent);
  },
  async getContent(contentId, accessToken) {
    return normalizeContent(
      await requestJson(
        `/api/content/${encodeURIComponent(contentId)}`,
        accessToken,
      ),
    );
  },
  async checkAccess(contentId, accessToken) {
    const payload = requireObject(
      await requestJson(
        `/api/access/check/${encodeURIComponent(contentId)}`,
        accessToken,
      ),
      "access decision",
    );
    const allowed = payload.access ?? payload.allowed;
    if (typeof allowed !== "boolean") {
      throw new ContentApiError(
        "The access decision response has an unsupported format.",
      );
    }
    return {
      allowed,
      reason:
        typeof payload.message === "string"
          ? payload.message
          : typeof payload.reason === "string"
          ? payload.reason
          : typeof payload.code === "string"
            ? payload.code
            : typeof payload.status === "string"
              ? payload.status
              : "",
    };
  },
  // Checks access and, only when granted, records one VIEW event in your reading history.
  async openContent(contentId, accessToken) {
    const payload = requireObject(
      await requestJson(
        `/api/access/open/${encodeURIComponent(contentId)}`,
        accessToken,
        { method: "POST" },
      ),
      "open resource",
    );
    return {
      allowed: payload.access === true,
      recorded: payload.recorded === true,
      message: typeof payload.message === "string" ? payload.message : "",
    };
  },
  // ADMIN only. The server rejects this for every other role.
  async grantPremium({ userId, durationDays }, accessToken) {
    return requireObject(
      await requestJson("/api/access/subscription/grant", accessToken, {
        method: "POST",
        body: { userId, durationDays },
      }),
      "grant",
    );
  },
  async getMySubscription(accessToken) {
    return normalizeSubscription(
      await requestJson("/api/access/subscription/my", accessToken),
    );
  },
  async getPlans(accessToken) {
    return normalizePlans(
      await requestJson("/api/access/subscription/plans", accessToken),
    );
  },
};

export function accessFailureState(error) {
  if (error instanceof ContentApiError && error.status === 401) {
    return { status: "unauthenticated", message: error.message };
  }
  if (error instanceof ContentApiError && error.status === 403) {
    return {
      status: accessReasonState(error.reason),
      message: error.message,
      reason: error.reason,
    };
  }
  return {
    status: "unavailable",
    message:
      error instanceof Error
        ? error.message
        : "Access could not be verified. Try again.",
  };
}

export function accessReasonState(reason) {
  const normalized = reason.toLowerCase().replace(/[_-]+/g, " ");
  if (normalized.includes("expir")) {
    return "expired";
  }
  if (
    normalized.includes("subscription required") ||
    normalized.includes("no subscription") ||
    normalized.includes("missing subscription") ||
    normalized.includes("no active subscription") ||
    normalized.includes("inactive subscription")
  ) {
    return "subscription_required";
  }
  return "denied";
}
