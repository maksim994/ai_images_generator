"use client";

import { useState, useEffect } from "react";

export function ImpersonationBanner() {
  const [state, setState] = useState<{
    isImpersonating: boolean;
    impersonateUser?: { email: string };
  } | null>(null);

  useEffect(() => {
    fetch("/api/admin/impersonate-status", { credentials: "include" })
      .then((res) => res.json())
      .then((data) => setState(data))
      .catch(() => setState({ isImpersonating: false }));
  }, []);

  if (!state?.isImpersonating || !state.impersonateUser) return null;

  async function handleStop() {
    await fetch("/api/admin/stop-impersonate", {
      method: "POST",
      credentials: "include",
    });
    window.location.reload();
  }

  return (
    <div className="h-10 flex items-center bg-amber-100 border-b border-amber-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between">
        <p className="text-sm font-medium text-amber-900">
          Вы вошли как {state.impersonateUser.email} (режим админа)
        </p>
        <button
          onClick={handleStop}
          className="text-sm font-medium text-amber-800 hover:text-amber-900 underline"
        >
          Выйти из режима
        </button>
      </div>
    </div>
  );
}
