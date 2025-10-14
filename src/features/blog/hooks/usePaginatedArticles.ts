"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import client from "@/lib/client";
import { BLOG_LIMIT } from "@/features/blog/constants";
import type { Article, ArticleResponse } from "@/features/blog/types";

type CacheEntry = {
  contents: Article[];
  totalCount: number;
  ts: number;
};

type FetchOptions = {
  ignoreCache?: boolean;
  signal?: AbortSignal;
};

type HookOptions = {
  initialPage: number;
  perPage?: number;
  cacheTtlMs?: number;
};

type UsePaginatedArticlesResult = {
  articles: Article[];
  totalCount: number;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  loading: boolean;
  error: string | null;
  refresh: () => void;
};

const FIVE_MINUTES = 5 * 60 * 1000;

const isAbortError = (error: unknown) => {
  if (typeof error !== "object" || error === null) return false;
  const maybe = error as { name?: string; message?: string; code?: string };
  return (
    maybe.name === "CanceledError" ||
    maybe.message === "canceled" ||
    maybe.code === "ERR_CANCELED"
  );
};

export function usePaginatedArticles({
  initialPage,
  perPage = BLOG_LIMIT,
  cacheTtlMs = FIVE_MINUTES,
}: HookOptions): UsePaginatedArticlesResult {
  const [articles, setArticles] = useState<Article[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(initialPage);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const cacheRef = useRef<Map<number, CacheEntry>>(new Map());
  const pendingRef = useRef<AbortController | null>(null);

  useEffect(() => {
    setCurrentPage(initialPage);
  }, [initialPage]);

  const fetchPage = useCallback(
    async (
      targetPage: number,
      { ignoreCache = false, signal }: FetchOptions = {},
    ) => {
      const safePage = Number.isFinite(targetPage) && targetPage > 0 ? Math.floor(targetPage) : 1;

      if (!ignoreCache) {
        const cached = cacheRef.current.get(safePage);
        const isFresh = cached && Date.now() - cached.ts < cacheTtlMs;
        if (cached && isFresh) {
          setArticles(cached.contents);
          setTotalCount(cached.totalCount);
          setError(null);
          setLoading(false);
          return;
        }
      }

      setLoading(true);
      setError(null);

      const offset = Math.max(0, (safePage - 1) * perPage);

      try {
        const res = await client.get<ArticleResponse>(
          `/blog?offset=${offset}&limit=${perPage}`,
          { signal },
        );

        if (signal?.aborted) return;

        const entry: CacheEntry = {
          contents: res.data.contents,
          totalCount: res.data.totalCount,
          ts: Date.now(),
        };

        cacheRef.current.set(safePage, entry);
        setArticles(entry.contents);
        setTotalCount(entry.totalCount);
      } catch (err) {
        if (signal?.aborted || isAbortError(err)) return;
        setError("Failed to load data. Please try again.");
        console.error("Error fetching blog data:", err);
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [cacheTtlMs, perPage],
  );

  useEffect(() => {
    const controller = new AbortController();
    pendingRef.current?.abort();
    pendingRef.current = controller;

    fetchPage(currentPage, { signal: controller.signal }).catch((err) => {
      if (!isAbortError(err)) {
        console.error("Unhandled fetch error:", err);
      }
    });

    return () => {
      controller.abort();
      if (pendingRef.current === controller) {
        pendingRef.current = null;
      }
    };
  }, [currentPage, fetchPage]);

  const refresh = useCallback(() => {
    if (pendingRef.current) {
      pendingRef.current.abort();
    }

    const controller = new AbortController();
    pendingRef.current = controller;
    cacheRef.current.delete(currentPage);

    fetchPage(currentPage, { ignoreCache: true, signal: controller.signal }).catch((err) => {
      if (!isAbortError(err)) {
        console.error("Unhandled refresh error:", err);
      }
    });
  }, [currentPage, fetchPage]);

  const handleSetCurrentPage = useCallback((page: number) => {
    setCurrentPage((prev) => {
      const next = Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
      return prev === next ? prev : next;
    });
  }, []);

  return {
    articles,
    totalCount,
    currentPage,
    setCurrentPage: handleSetCurrentPage,
    loading,
    error,
    refresh,
  };
}
