"use client";

import { createContext, useContext, useState, useCallback, useEffect } from "react";

interface BalanceContextValue {
  credits: number | null;
  spentByUser: number | null;
  loading: boolean;
  refreshBalance: () => Promise<void>;
}

const BalanceContext = createContext<BalanceContextValue | null>(null);

export function BalanceProvider({ children }: { children: React.ReactNode }) {
  const [credits, setCredits] = useState<number | null>(null);
  const [spentByUser, setSpentByUser] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshBalance = useCallback(async () => {
    try {
      const res = await fetch("/api/credits");
      const data = await res.json();
      if (res.ok) {
        if (typeof data.credits === "number") setCredits(data.credits);
        if (typeof data.spentByUser === "number") setSpentByUser(data.spentByUser);
      }
    } catch {
      setCredits(null);
      setSpentByUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshBalance();
  }, [refreshBalance]);

  return (
    <BalanceContext.Provider value={{ credits, spentByUser, loading, refreshBalance }}>
      {children}
    </BalanceContext.Provider>
  );
}

export function useBalance() {
  const ctx = useContext(BalanceContext);
  if (!ctx) throw new Error("useBalance must be used within BalanceProvider");
  return ctx;
}
