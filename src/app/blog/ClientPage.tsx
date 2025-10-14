"use client";

import { useCallback, useEffect, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { BLOG_LIMIT } from "@/features/blog/constants";
import { ArticleList, ArticleListSkeleton, PagingClient } from "@/features/blog";
import { usePaginatedArticles } from "@/features/blog/client";
import styles from "@/styles/page/blog.module.css";

const scrollToTopMarker = () => {
  const el = document.querySelector("[data-article-list-top]");
  (el as HTMLElement | null)?.scrollIntoView({ behavior: "smooth", block: "start" });
};

export default function ClientPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const pageFromUrl = useMemo(() => {
    const raw = searchParams?.get("page") ?? "1";
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
  }, [searchParams]);

  const {
    articles,
    totalCount,
    currentPage,
    setCurrentPage,
    loading,
    error,
    refresh,
  } = usePaginatedArticles({ initialPage: pageFromUrl, perPage: BLOG_LIMIT });

  useEffect(() => {
    scrollToTopMarker();
  }, [currentPage]);

  const syncUrlAndState = useCallback(
    (page: number) => {
      const params = new URLSearchParams(searchParams?.toString());
      if (page <= 1) {
        params.delete("page");
      } else {
        params.set("page", String(page));
      }

      const query = params.toString();
      const basePath = typeof window !== "undefined" ? window.location.pathname : "";
      router.replace(query ? `?${query}` : basePath);
      setCurrentPage(page);
    },
    [router, searchParams, setCurrentPage],
  );

  return (
    <main>
      <div className="container">
        <div className={styles["page-grid"]}>
          <aside className={styles["page-aside"]}>
            <h1 className={styles["page-title"]}>Hybrid CSR</h1>
            <p className={styles["page-desc"]}>
              Server-rendered shell; the article list is rendered on the client.
              Keeps <code>?page</code> in sync in the URL for pagination and back/forward navigation.
              Acronyms: CSR = Client-Side Rendering; RSC = React Server Components.
            </p>
          </aside>

          <section className={styles["page-content"]}>
            <div data-article-list-top />

            {error && (
              <div role="alert" className="my-4">
                <p>{error}</p>
                <button
                  onClick={refresh}
                  className="btn"
                  aria-label="Retry"
                  disabled={loading}
                >
                  Retry
                </button>
              </div>
            )}

            {loading && (
              <>
                <span className="sr-only" aria-live="polite">Loading...</span>
                <ArticleListSkeleton count={BLOG_LIMIT} />
                <div className={styles["paging-skeleton"]} />
              </>
            )}

            {!loading && !error && (
              <>
                <ArticleList articles={articles} basePath="/blog" />
                <PagingClient
                  totalCount={totalCount}
                  currentPage={currentPage}
                  perPage={BLOG_LIMIT}
                  onPageChange={syncUrlAndState}
                  disabled={loading}
                />
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}


