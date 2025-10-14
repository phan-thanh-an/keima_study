import Link from "next/link";
import "@/styles/component/paging.css";
import { BLOG_LIMIT } from "@/features/blog/constants";
import { buildPageRange, clampPage } from "../utils/pagination";

type Props = {
  totalCount: number;
  currentPage: number;
  perPage?: number;
  basePath?: string;
};

export default function PagingSegment({
  totalCount,
  currentPage,
  perPage = BLOG_LIMIT,
  basePath = "/blog_page",
}: Props) {
  const totalPages = Math.ceil(totalCount / perPage);
  if (totalPages <= 1) return null;

  const hrefFor = (page: number) => {
    const target = clampPage(page, totalPages);
    return `${basePath}${target > 1 ? `/page/${target}` : ""}`;
  };

  const range = buildPageRange(totalPages, currentPage);

  return (
    <nav className="paging" aria-label="Pagination">
      <Link
        href={hrefFor(1)}
        className={`nav ${currentPage === 1 ? "is-disabled" : ""}`}
        replace
        scroll={false}
        aria-label="First page"
      >
        {"<< First"}
      </Link>
      <Link
        href={hrefFor(currentPage - 1)}
        className={`nav ${currentPage === 1 ? "is-disabled" : ""}`}
        replace
        scroll={false}
        aria-label="Previous page"
      >
        {"< Prev"}
      </Link>

      {range.map((token, idx) => {
        if (token === "ellipsis") {
          return (
            <span key={`dots-${idx}`} className="ellipsis" aria-hidden>
              ...
            </span>
          );
        }

        const isActive = currentPage === token;

        return (
          <Link
            key={token}
            href={hrefFor(token)}
            replace
            scroll={false}
            className={`page ${isActive ? "is-active" : ""}`}
            aria-current={isActive ? "page" : undefined}
          >
            {token}
          </Link>
        );
      })}

      <Link
        href={hrefFor(currentPage + 1)}
        className={`nav ${currentPage === totalPages ? "is-disabled" : ""}`}
        replace
        scroll={false}
        aria-label="Next page"
      >
        {"Next >"}
      </Link>
      <Link
        href={hrefFor(totalPages)}
        className={`nav ${currentPage === totalPages ? "is-disabled" : ""}`}
        replace
        scroll={false}
        aria-label="Last page"
      >
        {"Last >>"}
      </Link>
    </nav>
  );
}
