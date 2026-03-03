"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { useBalance } from "@/contexts/BalanceContext";
import { ImpersonationBanner } from "./ImpersonationBanner";

export function Header() {
  const { data: session, status } = useSession();
  const { credits, spentByUser, loading } = useBalance();
  const [impersonating, setImpersonating] = useState(false);

  useEffect(() => {
    fetch("/api/admin/impersonate-status", { credentials: "include" })
      .then((res) => res.json())
      .then((data) => setImpersonating(data.isImpersonating ?? false))
      .catch(() => setImpersonating(false));
  }, []);

  const isAdmin = (session?.user as { role?: string } | undefined)?.role === "admin";

  return (
    <header className="absolute inset-x-0 top-0 z-50 bg-white/95 backdrop-blur border-b border-gray-200">
      {impersonating && <ImpersonationBanner />}
        <nav
          className="flex items-center justify-between p-4 lg:px-8 gap-x-4"
          aria-label="Global"
        >
          <div className="flex lg:flex-1">
            <Link href="/" className="-m-1.5 p-1.5">
              <span className="text-xl font-bold text-blue-600">
                Nano Banana
              </span>
            </Link>
          </div>
          <div className="flex items-center gap-x-4 lg:gap-x-8">
            {status === "authenticated" && (
              <>
                <Link
                  href="/"
                  className="text-sm font-semibold leading-6 text-gray-900 hover:text-blue-600 transition-colors"
                >
                  Генератор
                </Link>
                <Link
                  href="/history"
                  className="text-sm font-semibold leading-6 text-gray-900 hover:text-blue-600 transition-colors"
                >
                  История
                </Link>
                {isAdmin && (
                  <Link
                    href="/admin"
                    className="text-sm font-semibold leading-6 text-amber-700 hover:text-amber-600 transition-colors"
                  >
                    Админка
                  </Link>
                )}
              </>
            )}
          </div>
          <div className="flex items-center gap-3">
            {status === "authenticated" && (
              <>
                <div
                  className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium ${
                    credits !== null
                      ? credits >= 400
                        ? "bg-green-50 text-green-800"
                        : "bg-amber-50 text-amber-800"
                      : "bg-gray-100 text-gray-600"
                  }`}
                  title="Баланс кредитов"
                >
                  {loading ? (
                    <span className="animate-pulse">…</span>
                  ) : credits !== null ? (
                    <>
                      <span>{credits.toLocaleString("ru-RU")}</span>
                      <span className="text-gray-500 font-normal">кредитов</span>
                      {spentByUser != null && spentByUser > 0 && (
                        <>
                          <span className="text-gray-400">·</span>
                          <span className="text-gray-500">потрачено: {spentByUser.toLocaleString("ru-RU")}</span>
                        </>
                      )}
                    </>
                  ) : (
                    <span>—</span>
                  )}
                </div>
                <span className="text-sm text-gray-600">{session.user?.email}</span>
                <button
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="text-sm font-medium text-gray-600 hover:text-gray-900"
                >
                  Выход
                </button>
              </>
            )}
            {status === "unauthenticated" && (
              <Link
                href="/login"
                className="text-sm font-medium text-blue-600 hover:text-blue-500"
              >
                Вход
              </Link>
            )}
          </div>
        </nav>
    </header>
  );
}
