const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"
)
  .trim()
  .replace(/\/+$/, "");

class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

function getHttpErrorMessage(status, mode) {
  if (status === 401) {
    return "Email or password is incorrect.";
  }

  if (status === 403) {
    return "Sign-in is not permitted. Contact project support.";
  }

  if (status === 409 && mode === "register") {
    return "An account with this email already exists.";
  }

  if (status === 400 || status === 422) {
    return "Please check the submitted details.";
  }

  if (status >= 500) {
    return "Account services are temporarily unavailable. Try again later.";
  }

  return `Request unsuccessful (HTTP ${status}). Try again.`;
}

async function request(path, body, mode) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const responseText = await response.text();
  let payload = null;

  if (responseText) {
    try {
      payload = JSON.parse(responseText);
    } catch (error) {
      if (!(error instanceof SyntaxError)) {
        throw error;
      }
    }
  }

  if (!response.ok) {
    throw new ApiError(
      // The backend's 400 messages are written for users ("Email already registered",
      // "Password must be at least 6 characters long"), so show them; all others stay generic.
      response.status === 400 && typeof payload?.message === "string"
        ? payload.message
        : getHttpErrorMessage(response.status, mode),
      response.status,
    );
  }

  return payload;
}

export const authApi = {
  register({ name, email, password }) {
    return request(
      "/api/auth/register",
      { name, email, password },
      "register",
    );
  },
  login({ email, password }) {
    return request("/api/auth/login", { email, password }, "login");
  },
};

export { API_BASE_URL, ApiError };
