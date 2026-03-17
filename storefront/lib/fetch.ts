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
    } else {
        console.warn("[apiFetch] No access token found in localStorage.");
    }

    console.log(`[apiFetch] Request: ${options.method || "GET"} ${url}`);
    
    try {
        const res = await fetch(url, { ...options, headers });
        console.log(`[apiFetch] Response: ${res.status} ${url}`);
        
        if (res.status === 401) {
            console.error("[apiFetch] 401 Unauthorized! Token may be expired or invalid.");
            // Optional: clearAccessToken(); // Don't clear yet, let user see logs
        }
        
        return res;
    } catch (error) {
        console.error(`[apiFetch] Network Error: ${url}`, error);
        throw error;
    }
}
