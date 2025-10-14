export type PageToken = number | "ellipsis";

export function clampPage(page: number, totalPages: number): number {
  if (totalPages <= 0) return 1;
  return Math.max(1, Math.min(totalPages, page));
}

export function buildPageRange(
  totalPages: number,
  currentPage: number,
  siblingCount = 1,
): PageToken[] {
  if (totalPages <= 0) return [];

  const safeCurrent = clampPage(currentPage, totalPages);
  const totalNumbers = siblingCount * 2 + 5; // first, last, current, siblings, and two ellipsis tokens

  if (totalPages <= totalNumbers) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1);
  }

  const left = Math.max(2, safeCurrent - siblingCount);
  const right = Math.min(totalPages - 1, safeCurrent + siblingCount);

  const shouldShowLeftEllipsis = left > 2;
  const shouldShowRightEllipsis = right < totalPages - 1;

  const range: PageToken[] = [1];

  if (shouldShowLeftEllipsis) range.push("ellipsis");

  for (let page = left; page <= right; page += 1) {
    range.push(page);
  }

  if (shouldShowRightEllipsis) range.push("ellipsis");

  range.push(totalPages);

  return range;
}
