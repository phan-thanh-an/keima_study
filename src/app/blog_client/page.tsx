"use client";

import { useCallback, useEffect } from "react";
import { BLOG_LIMIT } from "@/features/blog/constants";
import {
  ArticleList,
  ArticleListSkeleton,
  PagingClient,
} from "@/features/blog";
import styles from "@/styles/page/blog.module.css";
import { usePaginatedArticles } from "@/features/blog/client";

const scrollToTopMarker = () => {
  const el = document.querySelector("[data-article-list-top]");
  (el as HTMLElement | null)?.scrollIntoView({ behavior: "smooth", block: "start" });
};

export default function BlogClient() {
  const {
    articles,
    totalCount,
    currentPage,
    setCurrentPage,
    loading,
    error,
    refresh,
  } = usePaginatedArticles({ initialPage: 1, perPage: BLOG_LIMIT });

  useEffect(() => {
    scrollToTopMarker();
  }, [currentPage]);

  const handlePageChange = useCallback(
    (page: number) => {
      setCurrentPage(page);
    },
    [setCurrentPage],
  );

  return (
    <main>
      <div className="container">
        <div className={styles["page-grid"]}>
          <aside className={styles["page-aside"]}>
            <h1 className={styles["page-title"]}>Only CSR</h1>
            <p className={styles["page-desc"]}>
              Client-only; local state (no URL sync).
              Acronym: CSR = Client-Side Rendering.
            </p>
            <div className={styles["page-note"]}>
              <p><strong>CSR</strong>: everything runs in the browser; data and pagination update instantly.</p>
            </div>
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
                <ArticleList articles={articles} basePath="/blog_client" />
                <PagingClient
                  totalCount={totalCount}
                  currentPage={currentPage}
                  perPage={BLOG_LIMIT}
                  onPageChange={handlePageChange}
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





