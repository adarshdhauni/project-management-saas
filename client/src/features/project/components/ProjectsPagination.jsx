import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

const ProjectsPagination = ({
  page,
  pagination,
  handlePageChange,
  isFetching,
}) => {
  return (
    <div className="flex flex-col gap-4 border-t border-border px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <p className="text-xs text-muted-foreground">
        Page {pagination.page} of {pagination.totalPages}
      </p>

      <Pagination className="mx-0 w-auto sm:justify-end">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              href="#"
              onClick={(event) => {
                event.preventDefault();

                if (pagination.hasPreviousPage && !isFetching) {
                  handlePageChange(page - 1);
                }
              }}
              aria-disabled={!pagination.hasPreviousPage || isFetching}
              className={
                !pagination.hasPreviousPage || isFetching
                  ? "pointer-events-none opacity-50"
                  : "cursor-pointer"
              }
            />
          </PaginationItem>

          {Array.from(
            {
              length: pagination.totalPages,
            },
            (_, index) => index + 1,
          ).map((pageNumber) => (
            <PaginationItem key={pageNumber}>
              <button
                type="button"
                onClick={() => handlePageChange(pageNumber)}
                disabled={isFetching}
                className={`inline-flex size-9 cursor-pointer items-center justify-center rounded-md text-sm ${
                  pageNumber === pagination.page
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted"
                } ${isFetching ? "pointer-events-none opacity-50" : ""}`}
              >
                {pageNumber}
              </button>
            </PaginationItem>
          ))}

          <PaginationItem>
            <PaginationNext
              href="#"
              onClick={(event) => {
                event.preventDefault();

                if (pagination.hasNextPage && !isFetching) {
                  handlePageChange(page + 1);
                }
              }}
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

export default ProjectsPagination;
