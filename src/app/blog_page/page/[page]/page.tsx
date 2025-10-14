import { BLOG_LIMIT } from "@/features/blog/constants";
import { ArticleList, PagingSegment } from "@/features/blog";
import type { ArticleResponse } from "@/features/blog/types";
import serverClient from "@/lib/serverClient";
import styles from "@/styles/page/blog.module.css";

type Params = { page: string };

type Props = {
  params: Promise<Params>;
};

export const revalidate = 3600;

export default async function Blog({ params }: Props) {
  const { page } = await params;
  const currentPage = Number.parseInt(page, 10) || 1;
  const offset = Math.max(0, (currentPage - 1) * BLOG_LIMIT);

  const res = await serverClient.get<ArticleResponse>(`/blog?offset=${offset}&limit=${BLOG_LIMIT}`);
  const data = res.data;

  return (
    <main className="main">
      <div className="container">
        <div className={styles["page-grid"]}>
          <aside className={styles["page-aside"]}>
            <h1 className={styles["page-title"]}>ISR - /page/N</h1>
            <p className={styles["page-desc"]}>
              Server-rendered (revalidate 1h); route segment.
            </p>
            <div className={styles["page-note"]}>
              <p><strong>ISR</strong>: static cache with background regeneration based on <code>revalidate</code>.</p>
              <p><strong>revalidate = 3600s</strong>: the first request after expiry triggers a rebuild; subsequent requests receive the fresh page.</p>
              <p><strong>/page/N</strong>: pagination via URL segments; SEO-friendly links.</p>
            </div>
          </aside>
          <section className={styles["page-content"]}>
            <ArticleList articles={data.contents} basePath="/blog_page" />
            <PagingSegment totalCount={data.totalCount} currentPage={currentPage} />
          </section>
        </div>
      </div>
    </main>
  );
}
