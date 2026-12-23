import { getAuthToken } from "@/lib/cookies";
import type {
  ApiErrorResponse,
  ApiErrorSource,
  ApiSuccessResponse,
} from "@/types";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "http://localhost:5000/api/v1";

export class ApiError extends Error {
  statusCode: number;
  errorSources: ApiErrorSource[];
  fieldErrors: Record<string, string>;

  constructor(
    message: string,
    statusCode: number,
    errorSources: ApiErrorSource[] = []
  ) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.errorSources = errorSources;
    this.fieldErrors = normalizeFieldErrors(errorSources);
  }
}

export function normalizeFieldErrors(
  errorSources: ApiErrorSource[] = []
): Record<string, string> {
  const map: Record<string, string> = {};
  for (const src of errorSources) {
    if (!src.path) continue;
    const cleanPath = src.path.replace(/^(body|query|params)\./, "");
    if (cleanPath && !map[cleanPath]) {
      map[cleanPath] = src.message;
    }
  }
  return map;
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  token?: string | null;
  skipAuth?: boolean;
  params?: Record<string, string | number | boolean | undefined | null>;
}

export function buildQueryString(
  params?: Record<string, string | number | boolean | undefined | null>
): string {
  if (!params) return "";
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      searchParams.set(key, String(value));
    }
  }
  const qs = searchParams.toString();
  return qs ? `?${qs}` : "";
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<ApiSuccessResponse<T>> {
  const { body, token, skipAuth = false, params, headers, ...rest } = options;

  const url = `${API_BASE_URL}${
    endpoint.startsWith("/") ? endpoint : `/${endpoint}`
  }${buildQueryString(params)}`;

  const resolvedHeaders = new Headers(headers);
  if (body !== undefined && !resolvedHeaders.has("Content-Type")) {
    resolvedHeaders.set("Content-Type", "application/json");
  }

  if (!skipAuth) {
    const authToken = token !== undefined ? token : getAuthToken();
    if (authToken) {
      resolvedHeaders.set("Authorization", `Bearer ${authToken}`);
    }
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...rest,
      headers: resolvedHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: rest.cache ?? "no-store",
    });
  } catch {
    throw new ApiError(
      "Unable to reach the EventHive server. Please check your connection and try again.",
      0
    );
  }

  let payload: ApiSuccessResponse<T> | ApiErrorResponse | null = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok || !payload || !payload.success) {
    const errPayload = payload as ApiErrorResponse | null;
    throw new ApiError(
      errPayload?.message || `Request failed with status ${response.status}`,
      errPayload?.statusCode || response.status,
      errPayload?.errorSources || []
    );
  }

  return payload;
}

export const api = {
  get: <T>(
    endpoint: string,
    options?: Omit<RequestOptions, "method" | "body">
  ) => apiRequest<T>(endpoint, { ...options, method: "GET" }),
  post: <T>(
    endpoint: string,
    body?: unknown,
    options?: Omit<RequestOptions, "method" | "body">
  ) => apiRequest<T>(endpoint, { ...options, method: "POST", body }),
  patch: <T>(
    endpoint: string,
    body?: unknown,
    options?: Omit<RequestOptions, "method" | "body">
  ) => apiRequest<T>(endpoint, { ...options, method: "PATCH", body }),
  delete: <T>(
    endpoint: string,
    options?: Omit<RequestOptions, "method" | "body">
  ) => apiRequest<T>(endpoint, { ...options, method: "DELETE" }),
};
