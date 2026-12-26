import { ArrowLeft, ArrowRight, House } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";

const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md text-center">
        <p className="text-sm font-semibold tracking-widest text-primary">
          PAGE NOT FOUND
        </p>

        <h1 className="mt-4 text-8xl font-bold tracking-tighter text-foreground sm:text-9xl">
          404
        </h1>

        <h2 className="mt-6 text-xl font-semibold tracking-tight sm:text-2xl">
          We couldn't find that page
        </h2>

        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          The page you're looking for doesn't exist, may have been moved, or the
          URL might be incorrect.
        </p>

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

          <Button
            render={
              <Link to="/dashboard">
                <House className="mr-2 size-4" />
                Back to dashboard
                <ArrowRight className="ml-2 size-4" />
              </Link>
            }
            className="cursor-pointer"
          />
        </div>
      </div>
    </main>
  );
};

export default NotFoundPage;
