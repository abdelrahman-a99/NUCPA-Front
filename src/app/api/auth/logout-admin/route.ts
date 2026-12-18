import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const COOKIE_ACCESS = "nucpa_admin_access";
const COOKIE_REFRESH = "nucpa_admin_refresh";

function backendBase() {
  if (process.env.NODE_ENV === "development") {
    return "http://127.0.0.1:8000";
  }
  return process.env.NUCPA_API_BASE_URL || process.env.NEXT_PUBLIC_NUCPA_API_BASE_URL;
}

export async function POST() {
  const c = cookies();
  const access = c.get(COOKIE_ACCESS)?.value || "";

  try {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (access) headers["Authorization"] = `Bearer ${access}`;
    await fetch(`${backendBase()}/registration/auth/logout/`, {
      method: "POST",
      headers,
    });
  } catch (e) {
    console.error("[Admin Logout Proxy] Backend logout failed:", e);
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_ACCESS, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  res.cookies.set(COOKIE_REFRESH, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
