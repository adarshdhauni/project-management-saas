import { AlertTriangle, ArrowLeft, House, RefreshCw } from "lucide-react";
import {
  isRouteErrorResponse,
  Link,
  useNavigate,
  useRouteError,
} from "react-router-dom";

import { Button } from "@/components/ui/button";

const RouteErrorPage = () => {
  const error = useRouteError();
  const navigate = useNavigate();

  const status = isRouteErrorResponse(error) ? error.status : null;

  const isNotFound = status === 404;
  const isForbidden = status === 403;

  const title = isNotFound
    ? "Page not found"
    : isForbidden
      ? "Access denied"
      : "Something went wrong";

  const description = isNotFound
    ? "The page you're looking for doesn't exist or may have been moved."
    : isForbidden
      ? "You don't have permission to access this resource."
      : "An unexpected error occurred while loading this page. Please try again.";

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertTriangle className="size-7" />
        </div>

        <h1 className="mt-6 text-2xl font-semibold tracking-tight sm:text-3xl">
          {title}
        </h1>

        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          {description}
        </p>

        {status && (
          <p className="mt-3 text-xs font-medium text-muted-foreground">
            Error code: {status}
          </p>
        )}

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate(-1)}
            className="cursor-pointer"
          >
            <ArrowLeft className="mr-2 size-4" />
            Go back
          </Button>

          {isForbidden ? (
            <Button
              render={
                <Link to="/dashboard">
                  <House className="mr-2 size-4" />
                  Back to dashboard
                </Link>
              }
              className="cursor-pointer"
            />
          ) : (
            <Button
              type="button"
              onClick={() => navigate(0)}
              className="cursor-pointer"
            >
              <RefreshCw className="mr-2 size-4" />
              Try again
            </Button>
          )}
        </div>
      </div>
    </main>
  );
};

export default RouteErrorPage;
