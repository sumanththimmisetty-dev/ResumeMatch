import { useEffect, useLayoutEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ClerkProvider, useAuth } from "@clerk/react";
import { dark } from "@clerk/ui/themes";
import { beginSession, configureAuthSession } from "@/lib/session";

const appearance = {
  theme: dark,
  captcha: { theme: "dark" as const },
  variables: {
    colorPrimary: "#10B981",
    colorPrimaryForeground: "#022C22",
    colorBackground: "#111420",
    colorInput: "#181D2E",
    colorBorder: "#23283B",
    fontFamily: "'Geist Variable', sans-serif",
    borderRadius: "0.75rem",
  },
};

interface ClerkConfig {
  enabled: boolean;
  publishable_key: string;
  proxy_url: string;
}

// Registers getToken/signOut with lib/session and clears the cache when the session switches.
function AuthBridge({ children }: { children: React.ReactNode }) {
  const { isLoaded, sessionId, getToken, signOut } = useAuth();
  const [readySession, setReadySession] = useState<typeof sessionId>();
  useLayoutEffect(() => {
    if (!isLoaded) return;
    configureAuthSession({ getToken: () => getToken(), signOut: (redirectUrl) => signOut({ redirectUrl }) });
    if (readySession === sessionId) return;
    if (readySession !== undefined) beginSession();
    setReadySession(sessionId);
  }, [isLoaded, sessionId, readySession, getToken, signOut]);
  return isLoaded && sessionId !== undefined && readySession === sessionId ? <>{children}</> : null;
}

// Starts Clerk from the backend's runtime config, so deploy's live keys need no rebuild.
export default function ClerkAuthProvider({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const [config, setConfig] = useState<ClerkConfig | null>(null);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async (attempt = 0) => {
      try {
        const cfg = (await (await fetch(`/api/clerk/config`)).json()) as ClerkConfig;
        if (cfg.enabled) {
          if (!cancelled) setConfig(cfg);
          return;
        }
      } catch {
        /* retry below */
      }
      if (cancelled) return;
      if (attempt >= 20) return setUnavailable(true);
      setTimeout(() => load(attempt + 1), 1500);
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (unavailable)
    return <p style={{ padding: 24 }}>Sign-in is unavailable right now. Refresh the page to try again.</p>;
  if (!config) return null;
  return (
    <ClerkProvider
      publishableKey={config.publishable_key}
      proxyUrl={config.proxy_url || undefined}
      appearance={appearance}
      routerPush={(to: string) => navigate(to)}
      routerReplace={(to: string) => navigate(to, { replace: true })}
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      signInFallbackRedirectUrl="/dashboard"
      signUpFallbackRedirectUrl="/dashboard"
      afterSignOutUrl="/"
    >
      <AuthBridge>{children}</AuthBridge>
    </ClerkProvider>
  );
}
