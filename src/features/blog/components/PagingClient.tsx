import "@/styles/component/paging.css";
import { BLOG_LIMIT } from "@/features/blog/constants";
import { buildPageRange, clampPage } from "../utils/pagination";

type Props = {
  totalCount: number;
  currentPage: number;
  perPage?: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
};

export default function PagingClient({
  totalCount,
  currentPage,
  perPage = BLOG_LIMIT,
  onPageChange,
  disabled = false,
}: Props) {
  const totalPages = Math.ceil(totalCount / perPage);
  if (totalPages <= 1) return null;

  const goto = (page: number) => {
    if (disabled) return;
    const next = clampPage(page, totalPages);
    if (next !== currentPage) onPageChange(next);
  };

  const range = buildPageRange(totalPages, currentPage);

  return (
    <nav className="paging" aria-label="Pagination">
      <button
        type="button"
        className={`nav ${currentPage === 1 ? "is-disabled" : ""}`}
        onClick={() => goto(1)}
        aria-label="First page"
        disabled={disabled || currentPage === 1}
      >
        {"<< First"}
      </button>
      <button
        type="button"
        className={`nav ${currentPage === 1 ? "is-disabled" : ""}`}
        onClick={() => goto(currentPage - 1)}
        aria-label="Previous page"
        disabled={disabled || currentPage === 1}
      >
        {"< Prev"}
      </button>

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
          <button
            key={token}
            type="button"
            onClick={() => goto(token)}
            className={`page ${isActive ? "is-active" : ""}`}
            aria-current={isActive ? "page" : undefined}
            disabled={disabled}
          >
            {token}
          </button>
        );
      })}

      <button
        type="button"
        className={`nav ${currentPage === totalPages ? "is-disabled" : ""}`}
        onClick={() => goto(currentPage + 1)}
        aria-label="Next page"
        disabled={disabled || currentPage === totalPages}
      >
        {"Next >"}
      </button>
      <button
        type="button"
        className={`nav ${currentPage === totalPages ? "is-disabled" : ""}`}
        onClick={() => goto(totalPages)}
        aria-label="Last page"
        disabled={disabled || currentPage === totalPages}
      >
        {"Last >>"}
      </button>
    </nav>
  );
}
