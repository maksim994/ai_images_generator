"use client";

import { useState, useCallback, useEffect } from "react";
import Link from "next/link";
import { HistorySection } from "@/components/HistorySection";
import type { GenerationRecord } from "@/lib/types";

export default function HistoryPage() {
  const [generations, setGenerations] = useState<GenerationRecord[]>([]);

  const fetchHistory = useCallback(async () => {
    try {
      const res = await fetch("/api/history");
      const data = await res.json();
      if (res.ok && data.generations) {
        setGenerations(data.generations);
      } else {
        setGenerations([]);
      }
    } catch {
      setGenerations([]);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="text-sm font-medium text-blue-600 hover:text-blue-500 flex items-center gap-1"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Генератор
          </Link>
        </div>
        <HistorySection
          generations={generations}
          onRefresh={fetchHistory}
          showGeneratorLink
        />
      </div>
    </main>
  );
}
