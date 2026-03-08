import React from "react";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

function getSmartPages(totalPages, currentPage) {
  const pages = [];
  if (totalPages <= 5) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
    return pages;
  }
  pages.push(1);
  if (currentPage > 3) pages.push("...");
  for (
    let i = Math.max(2, currentPage - 1);
    i <= Math.min(totalPages - 1, currentPage + 1);
    i++
  ) {
    if (i === 1 || i === totalPages) continue;
    pages.push(i);
  }
  if (currentPage < totalPages - 2) pages.push("...");
  pages.push(totalPages);
  return pages;
}

export default function SmartPagination({
  totalPages,
  currentPage,
  onPageChange,
}) {
  if (totalPages <= 1) return null;
  return (
    <Pagination>
      <PaginationContent className="gap-1">
        <PaginationItem>
          <PaginationPrevious
            onClick={() => {
              if (currentPage > 1) {
                onPageChange(currentPage - 1);
              }
            }}
            className={
              currentPage === 1
                ? "pointer-events-none opacity-50"
                : "cursor-pointer hover:bg-amber-100 dark:hover:bg-amber-900/30 border-amber-600/20"
            }
          />
        </PaginationItem>

        {getSmartPages(totalPages, currentPage).map((pageNum, idx) =>
          pageNum === "..." ? (
            <PaginationItem key={"ellipsis-" + idx}>
              <span className="px-2 text-gray-400">...</span>
            </PaginationItem>
          ) : (
            <PaginationItem key={pageNum}>
              <PaginationLink
                onClick={() => onPageChange(pageNum)}
                isActive={currentPage === pageNum}
                className={
                  currentPage === pageNum
                    ? "cursor-pointer bg-amber-600 text-white hover:bg-amber-700 dark:bg-amber-700 dark:hover:bg-amber-600"
                    : "cursor-pointer hover:bg-amber-100 dark:hover:bg-amber-900/30 border-amber-600/20"
                }
              >
                {pageNum}
              </PaginationLink>
            </PaginationItem>
          ),
        )}

        <PaginationItem>
          <PaginationNext
            onClick={() => {
              if (currentPage < totalPages) {
                onPageChange(currentPage + 1);
              }
            }}
            className={
              currentPage === totalPages
                ? "pointer-events-none opacity-50"
                : "cursor-pointer hover:bg-amber-100 dark:hover:bg-amber-900/30 border-amber-600/20"
            }
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

// <div className="flex justify-center">
//   <SmartPagination
//     totalPages={pagination.pages}
//     currentPage={currentPage}
//     onPageChange={setCurrentPage}
//   />
// </div>;
