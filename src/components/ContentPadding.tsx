"use client";

import { useState, useEffect } from "react";

export function ContentPadding({ children }: { children: React.ReactNode }) {
  const [impersonating, setImpersonating] = useState(false);

  useEffect(() => {
    fetch("/api/admin/impersonate-status", { credentials: "include" })
      .then((res) => res.json())
      .then((data) => setImpersonating(data.isImpersonating ?? false))
      .catch(() => setImpersonating(false));
  }, []);

  return (
    <div className={impersonating ? "pt-24" : "pt-16"}>
      {children}
    </div>
  );
}
