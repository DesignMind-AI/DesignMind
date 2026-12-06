type OtpRequest = {
  email: string;
  name?: string;
};

type OtpVerification = OtpRequest & {
  otp: string;
};

type AuthRoute = "login" | "signup";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "/api/v1").replace(
  /\/$/,
  "",
);

export class AuthApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "AuthApiError";
  }
}

async function responseError(response: Response): Promise<AuthApiError> {
  const body = await response.text();
  let message = "";

  if (body) {
    try {
      const payload: unknown = JSON.parse(body);
      if (typeof payload === "object" && payload !== null) {
        const record = payload as Record<string, unknown>;
        if (typeof record.message === "string") message = record.message;
        else if (typeof record.error === "string") message = record.error;
      }
    } catch {
      message = body.trim().slice(0, 300);
    }
  }

  return new AuthApiError(
    message ||
      `Request failed (${response.status}${response.statusText ? ` ${response.statusText}` : ""}).`,
    response.status,
  );
}

async function request(
  path: string,
  options: {
    method: "GET" | "POST";
    body?: object;
    signal?: AbortSignal;
    allowUnauthorized?: boolean;
  },
): Promise<boolean> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method,
    credentials: "include",
    headers: options.body ? { "Content-Type": "application/json" } : undefined,
    body: options.body ? JSON.stringify(options.body) : undefined,
    signal: options.signal,
  });

  if (!response.ok && !(options.allowUnauthorized && response.status === 401)) {
    throw await responseError(response);
  }

  if (response.headers.get("content-type")?.includes("text/html")) {
    throw new AuthApiError(
      "The API returned a web page instead of an auth response. Check VITE_API_BASE_URL.",
    );
  }

  await response.text();
  return response.ok;
}

export async function requestOtp(
  route: AuthRoute,
  payload: OtpRequest,
): Promise<void> {
  const body =
    route === "signup"
      ? { name: payload.name ?? "", email: payload.email }
      : { email: payload.email };

  await request(`/auth/${route}/request-otp`, { method: "POST", body });
}

export async function verifyOtp(
  route: AuthRoute,
  payload: OtpVerification,
): Promise<void> {
  const body =
    route === "signup"
      ? { name: payload.name ?? "", email: payload.email, otp: payload.otp }
      : { email: payload.email, otp: payload.otp };

  await request(`/auth/${route}/verify-otp`, { method: "POST", body });
}

export async function checkSession(signal?: AbortSignal): Promise<boolean> {
  return request("/auth/me", {
    method: "GET",
    signal,
    allowUnauthorized: true,
  });
}

export async function logout(): Promise<void> {
  await request("/auth/logout", { method: "POST" });
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  return "Something went wrong. Please try again.";
}
