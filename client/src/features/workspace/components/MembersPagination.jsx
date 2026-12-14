import React from "react";

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

const MembersPagination = ({
  page,
  pagination,
  handlePageChange,
  handleNextPage,
  handlePreviousPage,
  isFetching,
}) => {
  return (
    <div className="flex flex-col gap-4 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-muted-foreground">
        Page {pagination.page} of {pagination.totalPages}
      </p>

      <Pagination className="mx-0 w-auto sm:justify-end">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              href="#"
              onClick={handlePreviousPage}
              aria-disabled={!pagination.hasPreviousPage || isFetching}
              className={
                !pagination.hasPreviousPage || isFetching
                  ? "pointer-events-none opacity-50"
                  : "cursor-pointer"
              }
            />
          </PaginationItem>

          {Array.from(
            { length: pagination.totalPages },
            (_, index) => index + 1,
          ).map((pageNumber) => (
            <PaginationItem key={pageNumber}>
              <PaginationLink
                href="#"
                isActive={page === pageNumber}
                onClick={(event) => {
                  event.preventDefault();

                  if (!isFetching && page !== pageNumber) {
                    handlePageChange(event, pageNumber);
                  }
                }}
                aria-disabled={isFetching}
                className={
                  isFetching
                    ? "pointer-events-none cursor-default opacity-60"
                    : "cursor-pointer"
                }
              >
                {pageNumber}
              </PaginationLink>
            </PaginationItem>
          ))}

          <PaginationItem>
            <PaginationNext
              href="#"
              onClick={handleNextPage}
              aria-disabled={!pagination.hasNextPage || isFetching}
              className={
                !pagination.hasNextPage || isFetching
                  ? "pointer-events-none opacity-50"
                  : "cursor-pointer"
              }
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
};

export default MembersPagination;
