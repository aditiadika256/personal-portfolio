import { useState, useEffect, useCallback } from "react";
import {
  fallbackPortfolioData,
  hasFirebaseConfig,
  loadPortfolioData,
  type PortfolioSource,
} from "../data/portfolioRepository";
import type { PortfolioData } from "../types/portfolio";

export function usePortfolioData() {
  const [data, setData] = useState<PortfolioData>(fallbackPortfolioData);
  const [source, setSource] = useState<PortfolioSource>("fallback");
  const [loading, setLoading] = useState<boolean>(() => hasFirebaseConfig());
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    const result = await loadPortfolioData();
    setData(result.data);
    setSource(result.source);
    setError(result.error);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!hasFirebaseConfig()) return;

    let cancelled = false;
    loadPortfolioData().then((result) => {
      if (cancelled) return;
      setData(result.data);
      setSource(result.source);
      setError(result.error);
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return {
    data,
    loading,
    source,
    isFallback: source === "fallback",
    error,
    refetch,
  };
}
