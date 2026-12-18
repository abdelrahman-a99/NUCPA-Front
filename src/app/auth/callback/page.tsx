"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function AuthCallbackPage() {
  const router = useRouter();
  const [statusMessage, setStatusMessage] = useState("Completing Login...");
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    async function handleCallback() {
      const timestamp = Date.now();
      const search = window.location.search;
      const urlParams = new URLSearchParams(search);
      const isAdminScope = urlParams.get("scope") === "admin";
      const storageKey = isAdminScope ? "nucpa_admin_auth_signal" : "nucpa_auth_signal";
      const channelName = isAdminScope ? "nucpa_admin_auth_channel" : "nucpa_auth_channel";
      const successEventType = isAdminScope ? "NUCPA_ADMIN_AUTH_SUCCESS" : "NUCPA_AUTH_SUCCESS";
      const errorEventType = isAdminScope ? "NUCPA_ADMIN_AUTH_ERROR" : "NUCPA_AUTH_ERROR";
      const targetRoute = isAdminScope ? "/nucpa-secret-admin/dashboard" : "/registration";
      const fallbackErrorRoute = isAdminScope ? "/nucpa-secret-admin/login" : "/";

      try {
        const authError = urlParams.get("error");
        if (authError === "unauthorized") {
          const email = urlParams.get("email");
          throw new Error(
            email
              ? `Access denied: ${email} is not authorized to access the Admin Dashboard.`
              : "Access denied: This Gmail account is not authorized to access the Admin Dashboard."
          );
        }

        // Get tokens from URL hash or query params
        const hash = window.location.hash;
        let tokenB64 = "";

        if (hash && hash.includes("token=")) {
          const match = hash.match(/token=([^&]+)/);
          if (match) tokenB64 = match[1];
        }

        if (!tokenB64) {
          tokenB64 = urlParams.get("token") || "";
        }

        const directAccess = urlParams.get("access_token");
        const directRefresh = urlParams.get("refresh_token");

        let access = "";
        let refresh = "";

        if (tokenB64) {
          let payloadStr;
          try {
            const rawBase64 = tokenB64.replace(/ /g, "+").replace(/-/g, "+").replace(/_/g, "/");
            const pad = rawBase64.length % 4;
            const base64 = pad ? rawBase64 + "=".repeat(4 - pad) : rawBase64;
            payloadStr = atob(base64);
          } catch (e) {
            throw new Error("Failed to decode base64 token: " + (e as Error).message);
          }

          let payload;
          try {
            payload = JSON.parse(payloadStr);
            access = payload.access || payload.access_token;
            refresh = payload.refresh || payload.refresh_token;
          } catch (e) {
            throw new Error("Failed to parse token JSON: " + (e as Error).message);
          }
        } else if (directAccess && directRefresh) {
          access = directAccess;
          refresh = directRefresh;
        }

        if (!access || !refresh) {
          throw new Error("Missing access or refresh tokens in URL");
        }

        const storeEndpoint = isAdminScope ? "/api/auth/store-admin" : "/api/auth/store";
        const storeRes = await fetch(storeEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ access, refresh }),
        });

        if (!storeRes.ok) {
          throw new Error("Token storage failed with status " + storeRes.status);
        }

        // 1. localStorage signal
        localStorage.setItem(
          storageKey,
          JSON.stringify({
            type: "success",
            timestamp,
          })
        );

        // 2. BroadcastChannel
        try {
          const channel = new BroadcastChannel(channelName);
          channel.postMessage({ type: successEventType, timestamp });
          channel.close();
        } catch {
          // ignore unsupported BroadcastChannel
        }

        // 3. postMessage
        if (window.opener && !window.opener.closed) {
          window.opener.postMessage({ type: successEventType, timestamp }, "*");
        }

        // 4. Close popup or redirect
        const isPopup = urlParams.get("mode") === "popup";

        if (isPopup || (window.opener && !window.opener.closed)) {
          try {
            if (window.opener && !window.opener.closed) {
              setTimeout(() => {
                try {
                  if (window.opener && !window.opener.closed) {
                    window.opener.location.href = window.location.origin + targetRoute;
                  }
                } catch {
                  // Ignore cross-origin or closed window errors
                }
              }, 500);
            }
          } catch {
            // ignore
          }

          setTimeout(() => window.close(), 1000);
          setTimeout(() => {
            if (!window.closed) {
              router.replace(targetRoute);
            }
          }, 1800);
        } else {
          router.push(targetRoute);
        }
      } catch (e: unknown) {
        const message = e instanceof Error ? e.message : "Authentication failed.";
        console.error("[Callback] Error:", message);
        setIsError(true);
        setStatusMessage(message);

        localStorage.setItem(
          storageKey,
          JSON.stringify({
            type: "error",
            message,
            timestamp,
          })
        );

        try {
          const channel = new BroadcastChannel(channelName);
          channel.postMessage({ type: errorEventType, message, timestamp });
          channel.close();
        } catch {
          // ignore
        }

        if (window.opener && !window.opener.closed) {
          window.opener.postMessage({ type: errorEventType, message, timestamp }, "*");
        }

        const isPopup = urlParams.get("mode") === "popup";
        if (isPopup || (window.opener && !window.opener.closed)) {
          setTimeout(() => window.close(), 2200);
          setTimeout(() => {
            if (!window.closed) {
              router.replace(fallbackErrorRoute);
            }
          }, 3000);
        } else {
          router.push(fallbackErrorRoute);
        }
      }
    }

    handleCallback();
  }, [router]);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "100vh",
        fontFamily: "sans-serif",
        textAlign: "center",
        padding: "24px",
      }}
    >
      <p style={{ fontSize: "1.2rem", fontWeight: "bold", color: isError ? "#dc2626" : "#111827" }}>
        {statusMessage}
      </p>
      <p style={{ color: "#666", marginTop: "8px" }}>
        {isError ? "Closing window..." : "Please wait, this window will close automatically."}
      </p>
    </div>
  );
}
