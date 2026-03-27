import { setAccessToken, clearAccessToken } from "./fetch";

/**
 * Keycloak token endpoint (local dev).
 * The backend validates JWTs issued by this realm.
 */
const KEYCLOAK_URL = "/api/auth/token";

/** Client-id registered in Keycloak (public client, no secret required) */
const KEYCLOAK_CLIENT_ID = "production-client";

export interface AuthUser {
    id: string;
    username: string;
    email: string;
    roles: string[];
}

/**
 * Exchange username/password for a Keycloak JWT via the Resource Owner
 * Password Credentials (ROPC) grant.
 *
 * On success:
 *  - stores the access_token in localStorage via setAccessToken()
 *  - returns a user object for the AuthContext
 *
 * On failure throws an error with a user-friendly message.
 */
export async function loginUser(data: { username: string; password: string }): Promise<AuthUser> {
    const body = new URLSearchParams({
        grant_type: "password",
        client_id: KEYCLOAK_CLIENT_ID,
        username: data.username,
        password: data.password,
        scope: "openid profile email",
    });

    let res: Response;
    try {
        res = await fetch(KEYCLOAK_URL, {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: body.toString(),
        });
    } catch (err: any) {
        console.error("fetch(/api/auth/token) failed with:", err);
        throw new Error(
            `Impossible de joindre le serveur d'authentification (Next.js route proxy failed: ${err.message || 'Network Error'})`
        );
    }

    if (!res.ok) {
        const payload = await res.json().catch(() => ({}));
        const description: string = payload.error_description || payload.error || "Identifiants invalides";
        throw new Error(description);
    }

    const tokens = await res.json();
    const accessToken: string = tokens.access_token;

    // Persist token so apiFetch() can attach it automatically
    setAccessToken(accessToken);

    // Decode the JWT payload (base64) to extract user info.
    // We don't verify the signature here – the backend does that.
    const [, payloadB64 = ""] = accessToken.split(".");
    const payloadJson = JSON.parse(
        atob(payloadB64.replace(/-/g, "+").replace(/_/g, "/"))
    );

    const user: AuthUser = {
        id: payloadJson.sub ?? "unknown",
        username: payloadJson.preferred_username ?? data.username,
        email: payloadJson.email ?? "",
        roles: payloadJson.realm_access?.roles ?? [],
    };

    return user;
}

export async function logoutUser(): Promise<void> {
    clearAccessToken();
}

// ─── Legacy stubs kept for backward-compatibility ─────────────────────────────
export async function registerUser(data: any) {
    return { id: "1", username: data.username, email: "user@test.com", roles: ["ROLE_USER"] };
}

export async function fetchProductById(id: string) {
    return { id, name: "Sample Product", price: 100, description: "A product" };
}

export async function createOrder(data: any) {
    return { id: "1", ...data };
}