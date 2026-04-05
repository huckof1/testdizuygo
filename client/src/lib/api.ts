const API_BASE = "";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
    this.name = "ApiError";
  }
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string> || {}),
    },
    ...options,
  });

  // Check if response is actually JSON before parsing
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    throw new ApiError(
      `Backend unavailable: expected JSON but got ${contentType || "unknown"} for ${path}`,
      response.status,
    );
  }

  if (!response.ok) {
    const text = await response.text();
    throw new ApiError(text || `request_failed:${response.status}`, response.status);
  }

  return response.json();
}
