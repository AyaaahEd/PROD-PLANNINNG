import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
        const textBody = await req.text();

        const keycloakUrl = "http://localhost:8086/auth/realms/production-realm/protocol/openid-connect/token";

        const response = await fetch(keycloakUrl, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
            },
            body: textBody,
        });

        const data = await response.json();

        return NextResponse.json(data, { status: response.status });
    } catch (error: any) {
        console.error("Error exchanging token:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
