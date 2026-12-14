"use client";

import { useCallback, useEffect, useRef, useState } from "react";

function getBackendBaseUrl() {
  return process.env.NEXT_PUBLIC_NUCPA_API_BASE_URL || "http://127.0.0.1:8000";
}

type UseGoogleLoginProps = {
  onSuccess?: () => void;
};

// Keep auth listeners active for up to 10 minutes even if COOP marks popup.closed === true
const AUTH_LISTENER_TIMEOUT_MS = 10 * 60 * 1000;

export function useGoogleLogin({ onSuccess }: UseGoogleLoginProps = {}) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const authPopupRef = useRef<Window | null>(null);
  const pollTimerRef = useRef<NodeJS.Timeout | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const isActiveRef = useRef(false);
  const onSuccessRef = useRef(onSuccess);
  const messageListenerRef = useRef<((event: MessageEvent) => void) | null>(null);
  const storageListenerRef = useRef<((event: StorageEvent) => void) | null>(null);

  useEffect(() => {
    onSuccessRef.current = onSuccess;
  }, [onSuccess]);

  const cleanup = useCallback(() => {
    isActiveRef.current = false;

    if (pollTimerRef.current) {
      clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    if (messageListenerRef.current) {
      window.removeEventListener("message", messageListenerRef.current);
      messageListenerRef.current = null;
    }

    if (storageListenerRef.current) {
      window.removeEventListener("storage", storageListenerRef.current);
      storageListenerRef.current = null;
    }

    if (channelRef.current) {
      channelRef.current.close();
      channelRef.current = null;
    }

    if (authPopupRef.current && !authPopupRef.current.closed) {
      authPopupRef.current.close();
    }
    authPopupRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      cleanup();
    };
  }, [cleanup]);

  const handleSuccess = useCallback(() => {
    if (!isActiveRef.current) return;
    localStorage.removeItem("nucpa_auth_signal");
    cleanup();
    setIsLoading(false);
    if (onSuccessRef.current) onSuccessRef.current();
  }, [cleanup]);

  const handleError = useCallback(
    (msg: string) => {
      if (!isActiveRef.current) return;
      console.error("[useGoogleLogin] Login error:", msg);
      localStorage.removeItem("nucpa_auth_signal");
      cleanup();
      setIsLoading(false);
      setError(msg);
    },
    [cleanup]
  );

  const login = useCallback(() => {
    cleanup();
    setError(null);
    setIsLoading(true);
    isActiveRef.current = true;
    localStorage.removeItem("nucpa_auth_signal");

    const backendBase = getBackendBaseUrl();
    // Pass current origin to backend so it knows where to redirect (handles port 3000 vs 3001)
    const successUrl = `/registration/auth/google/success/?mode=popup&frontend=${encodeURIComponent(window.location.origin)}`;
    const encodedSuccessUrl = encodeURIComponent(successUrl);
    const url = `${backendBase}/accounts/google/login/?next=${encodedSuccessUrl}`;

    const w = 520;
    const h = 680;
    const left = Math.max(0, window.screenX + (window.outerWidth - w) / 2);
    const top = Math.max(0, window.screenY + (window.outerHeight - h) / 2);

    authPopupRef.current = window.open(
      url,
      "nucpa_google_login",
      `popup=yes,width=${w},height=${h},left=${left},top=${top}`
    );

    if (!authPopupRef.current) {
      isActiveRef.current = false;
      setIsLoading(false);
      setError("Popup blocked. Please allow popups and try again.");
      return;
    }

    const onMessage = (event: MessageEvent) => {
      if (event.data?.type === "NUCPA_AUTH_SUCCESS") {
        handleSuccess();
      } else if (event.data?.type === "NUCPA_AUTH_ERROR") {
        handleError(event.data.error || "Authentication failed.");
      }
    };

    const onStorage = (event: StorageEvent) => {
      if (event.key === "nucpa_auth_signal" && event.newValue) {
        try {
          const signal = JSON.parse(event.newValue);
          if (signal.type === "success") {
            handleSuccess();
          } else if (signal.type === "error") {
            handleError(signal.message || "Authentication failed.");
          }
        } catch (e) {
          console.error("[useGoogleLogin] Failed to parse storage signal:", e);
        }
      }
    };

    messageListenerRef.current = onMessage;
    storageListenerRef.current = onStorage;
    window.addEventListener("message", onMessage);
    window.addEventListener("storage", onStorage);

    try {
      channelRef.current = new BroadcastChannel("nucpa_auth_channel");
      channelRef.current.onmessage = (event) => {
        if (event.data?.type === "NUCPA_AUTH_SUCCESS") {
          handleSuccess();
        }
      };
    } catch {
      // BroadcastChannel not supported; storage/message/polling listeners remain active.
    }

    // Safety cap so listeners don't run forever if user abandons the popup
    timeoutRef.current = setTimeout(() => {
      cleanup();
      setIsLoading(false);
    }, AUTH_LISTENER_TIMEOUT_MS);

    pollTimerRef.current = setInterval(() => {
      const signalRaw = localStorage.getItem("nucpa_auth_signal");
      if (signalRaw) {
        try {
          const signal = JSON.parse(signalRaw);
          if (signal.type === "success") {
            handleSuccess();
            return;
          } else if (signal.type === "error") {
            handleError(signal.message || "Authentication failed.");
            return;
          }
        } catch {
          // ignore malformed storage values
        }
      }

      // IMPORTANT: Do NOT call cleanup() when authPopupRef.current.closed is true!
      // Google's Cross-Origin-Opener-Policy (COOP) severs the popup reference as soon as
      // the popup navigates to accounts.google.com, making `.closed` return true while the
      // user is still completing Google sign-in. Only reset the button label so the UI stays
      // clickable while listeners remain active to catch the callback signal.
      if (authPopupRef.current && authPopupRef.current.closed) {
        setIsLoading(false);
      }
    }, 300);
  }, [cleanup, handleError, handleSuccess]);

  return { login, isLoading, error };
}
