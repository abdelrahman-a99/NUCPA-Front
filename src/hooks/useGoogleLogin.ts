"use client";

import { useCallback, useEffect, useRef, useState } from "react";

function getBackendBaseUrl() {
  return process.env.NEXT_PUBLIC_NUCPA_API_BASE_URL || "http://127.0.0.1:8000";
}

type UseGoogleLoginProps = {
  onSuccess?: () => void;
};

export function useGoogleLogin({ onSuccess }: UseGoogleLoginProps = {}) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const authPopupRef = useRef<Window | null>(null);
  const pollTimerRef = useRef<NodeJS.Timeout | null>(null);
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
      authPopupRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      cleanup();
    };
  }, [cleanup]);

  const handleSuccess = useCallback(() => {
    localStorage.removeItem("nucpa_auth_signal");
    cleanup();
    setIsLoading(false);
    if (onSuccessRef.current) onSuccessRef.current();
  }, [cleanup]);

  const handleError = useCallback(
    (msg: string) => {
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
      }
    };

    const onStorage = (event: StorageEvent) => {
      if (event.key === "nucpa_auth_signal" && event.newValue) {
        try {
          const signal = JSON.parse(event.newValue);
          if (signal.type === "success") {
            handleSuccess();
          } else if (signal.type === "error") {
            handleError(signal.message);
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
      // BroadcastChannel not supported; fallback listeners remain active.
    }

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

      if (authPopupRef.current && authPopupRef.current.closed) {
        if (!isActiveRef.current) return;
        cleanup();
        setIsLoading(false);
      }
    }, 500);
  }, [cleanup, handleError, handleSuccess]);

  return { login, isLoading, error };
}
