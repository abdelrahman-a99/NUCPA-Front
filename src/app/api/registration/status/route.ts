import { NextResponse } from "next/server";
import {
    REGISTRATION_CLOSE_ISO,
    REGISTRATION_OPEN_ISO,
    getScheduledRegistrationState,
} from "@/lib/site";

function backendBase() {
    if (process.env.NODE_ENV === "development") {
        return "http://127.0.0.1:8000";
    }
    return process.env.NUCPA_API_BASE_URL || process.env.NEXT_PUBLIC_NUCPA_API_BASE_URL;
}

export async function GET() {
    try {
        const res = await fetch(`${backendBase()}/registration/registration-status/`, {
            cache: "no-store",
        });
        const data = await res.json();
        return NextResponse.json(data, { status: res.status });
    } catch (error: any) {
        console.error("[Registration Status API] Error:", error.message || error);
        const scheduledState = getScheduledRegistrationState();
        return NextResponse.json(
            {
                error: "Backend connection failed",
                registration_open: scheduledState === "open",
                registration_state: scheduledState,
                auto_registration_schedule: true,
                registration_open_at: REGISTRATION_OPEN_ISO,
                registration_close_at: REGISTRATION_CLOSE_ISO,
            },
            { status: 502 }
        );
    }
}
