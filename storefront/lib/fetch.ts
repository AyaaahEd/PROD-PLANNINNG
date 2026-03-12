/**
 * apiFetch – a drop-in replacement for fetch() that automatically attaches
 * the Keycloak Access Token stored in localStorage as a Bearer header.
 *
 * Usage:
 *   const res = await apiFetch('/api/production/forms');
 *   // or with full URL
 *   const res = await apiFetch('http://localhost:8084/api/production/forms');
 */

const TOKEN_KEY = "access_token";

export function getAccessToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(TOKEN_KEY);
}

export function setAccessToken(token: string): void {
    if (typeof window !== "undefined") {
        localStorage.setItem(TOKEN_KEY, token);
    }
}

export function clearAccessToken(): void {
    if (typeof window !== "undefined") {
        localStorage.removeItem(TOKEN_KEY);
    }
}

export function buildAuthHeaders(extra?: Record<string, string>): Record<string, string> {
    const token = getAccessToken();
    const headers: Record<string, string> = { ...extra };
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }
    return headers;
}

export async function apiFetch(url: string, options: RequestInit = {}): Promise<Response> {
    const token = getAccessToken();
    const headers = new Headers(options.headers || {});
    
    if (token) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    return fetch(url, { ...options, headers });
}
