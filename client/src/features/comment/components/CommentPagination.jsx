import React from "react";

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

const CommentPagination = ({
  commentPagination,
  setCommentPage,
  isCommentsFetching,
}) => {
  return (
    <div>
      <div className="mt-6 flex flex-col gap-4 border-t border-border px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="text-xs text-muted-foreground">
          Page {commentPagination.page} of {commentPagination.totalPages}
        </p>

        <Pagination className="mx-0 w-auto sm:justify-end">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                onClick={(event) => {
                  event.preventDefault();

                  if (
                    commentPagination.hasPreviousPage &&
                    !isCommentsFetching
                  ) {
                    setCommentPage((page) => page - 1);
                  }
                }}
                aria-disabled={
                  !commentPagination.hasPreviousPage || isCommentsFetching
                }
                className={
                  !commentPagination.hasPreviousPage || isCommentsFetching
                    ? "pointer-events-none opacity-50"
                    : "cursor-pointer"
                }
              />
            </PaginationItem>

            <PaginationItem>
              <PaginationNext
                href="#"
                onClick={(event) => {
                  event.preventDefault();

                  if (commentPagination.hasNextPage && !isCommentsFetching) {
                    setCommentPage((page) => page + 1);
                  }
                }}
                aria-disabled={
                  !commentPagination.hasNextPage || isCommentsFetching
                }
                className={
                  !commentPagination.hasNextPage || isCommentsFetching
                    ? "pointer-events-none opacity-50"
                    : "cursor-pointer"
                }
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  );
};

export default CommentPagination;
