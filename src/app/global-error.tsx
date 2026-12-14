"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Lasting Paws global error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          background: "#1F2321",
          color: "#EDE4D6",
          fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 28,
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 680,
            background: "#282D2A",
            borderTop: "4px solid #B8924A",
            padding: "44px 40px",
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontSize: "0.95rem",
              fontWeight: 800,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#B8924A",
              marginBottom: 12,
            }}
          >
            Lasting Paws
          </div>
          <h1
            style={{
              margin: "0 0 14px",
              fontSize: "2.4rem",
              lineHeight: 1,
              textTransform: "uppercase",
              letterSpacing: "0.02em",
            }}
          >
            Something went <span style={{ color: "#B8924A" }}>wrong</span>
          </h1>
          <p style={{ margin: "0 auto 28px", maxWidth: 520, color: "#B9B0A2", lineHeight: 1.6 }}>
            This page hit an unexpected error. Reload to try again or return to the home page.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12 }}>
            <button
              type="button"
              onClick={() => reset()}
              style={{
                background: "#B8924A",
                color: "#1F2321",
                border: 0,
                padding: "13px 26px",
                fontWeight: 900,
                fontSize: "0.95rem",
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                cursor: "pointer",
              }}
            >
              Try again
            </button>
            <a
              href="/"
              style={{
                background: "#1F2321",
                color: "#EDE4D6",
                border: "1px solid #343935",
                padding: "13px 26px",
                fontWeight: 800,
                fontSize: "0.95rem",
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                textDecoration: "none",
              }}
            >
              Back to home
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}

