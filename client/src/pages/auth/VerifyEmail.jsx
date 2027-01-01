import { useState } from "react";
import { Link, useParams } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { useVerifyEmailMutation } from "@/features/user/userApi";
import { getErrorMessage } from "@/utils/get-error-message.utils";

const VerifyEmail = () => {
  const { token } = useParams();
  const [verifyEmail, { isLoading }] = useVerifyEmailMutation();
  const [result, setResult] = useState(null);

  const confirm = async () => {
    try {
      await verifyEmail(token).unwrap();
      setResult({ success: true, message: "Email verified. Sign in with your new address." });
    } catch (error) {
      setResult({ success: false, message: getErrorMessage(error) });
    }
  };

  return (
    <section className="space-y-4 rounded-xl border border-border bg-card p-6">
      <h1 className="text-xl font-semibold">Verify email address</h1>
      <p role="status" className="text-sm text-muted-foreground">
        {result?.message ?? "Confirm that you want to use this email address for your account."}
      </p>
      {!result?.success && (
        <Button onClick={confirm} disabled={isLoading}>
          {isLoading ? "Verifying..." : "Confirm email"}
        </Button>
      )}
      <div><Link className="text-sm underline" to="/auth/login">Go to login</Link></div>
    </section>
  );
};

export default VerifyEmail;
