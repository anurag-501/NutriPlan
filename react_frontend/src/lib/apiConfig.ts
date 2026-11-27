export interface ApiBaseUrlConfig {
  baseUrl: string;
  error?: string;
}

const PRODUCTION_API_CONFIG_ERROR =
  "Set VITE_API_BASE_URL to the public FastAPI HTTPS origin in Vercel (scheme and host only; no path, query, or fragment).";
const FRONTEND_API_CONFIG_ERROR =
  "VITE_API_BASE_URL points to the NutriPlan frontend. Set it to the separate FastAPI backend HTTPS origin.";

/**
 * In development, an empty base URL deliberately uses the Vite proxy.
 * A production build must have an explicit public HTTPS API origin and must
 * never fall back to the Vercel page origin or a developer's localhost.
 */
export function resolveApiBaseUrl(
  value: string | undefined,
  production: boolean,
  frontendOrigin?: string,
): ApiBaseUrlConfig {
  const baseUrl = (value ?? "").trim();
  if (!production) return { baseUrl: baseUrl.replace(/\/+$/, "") };
  if (!baseUrl) return { baseUrl: "", error: PRODUCTION_API_CONFIG_ERROR };

  try {
    const parsed = new URL(baseUrl);
    const hostname = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, "");
    const isLoopback = hostname === "localhost"
      || hostname === "::1"
      || hostname === "0.0.0.0"
      || hostname.startsWith("127.")
      || hostname.startsWith("::ffff:127.");
    if (parsed.protocol !== "https:"
      || isLoopback
      || parsed.username
      || parsed.password
      || parsed.pathname !== "/"
      || parsed.search
      || parsed.hash) {
      return { baseUrl: "", error: PRODUCTION_API_CONFIG_ERROR };
    }
    if (frontendOrigin && new URL(frontendOrigin).origin === parsed.origin) {
      return { baseUrl: "", error: FRONTEND_API_CONFIG_ERROR };
    }
    return { baseUrl: parsed.origin };
  } catch {
    return { baseUrl: "", error: PRODUCTION_API_CONFIG_ERROR };
  }
}
