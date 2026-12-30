import { ArrowLeft, ArrowRight, House, ShieldAlert } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";

const AccessDeniedPage = () => {
  const navigate = useNavigate();

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <ShieldAlert className="size-7" />
        </div>

        <p className="mt-6 text-sm font-semibold tracking-widest text-destructive">
          ACCESS DENIED
        </p>

        <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
          You don't have permission
        </h1>

        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          You don't have the necessary permissions to access this page or
          resource. Contact your workspace owner or administrator if you believe
          this is a mistake.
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
            nativeButton={false}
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

export default AccessDeniedPage;
