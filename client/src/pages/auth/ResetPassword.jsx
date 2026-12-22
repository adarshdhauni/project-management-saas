import { Eye, EyeOff } from "lucide-react";
import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/Input";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { useResetPasswordMutation } from "@/features/auth/authApi";
import PasswordRequirements from "@/features/auth/components/PasswordRequirements";
import PasswordStrength from "@/features/auth/components/PasswordStrength";
import focusField from "@/utils/focus-field.utils";
import { getErrorMessage } from "@/utils/get-error-message.utils";
import { getPasswordValidation } from "@/validations/password.validation";

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  const [values, setValues] = useState({
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [resetPassword, { isLoading: isResetting }] =
    useResetPasswordMutation();

  const { passwordRules, passwordStrength } = getPasswordValidation(
    values.password,
  );

  const isPasswordMatch =
    Boolean(values.password) && values.password === values.confirmPassword;

  const handleChange = (e) => {
    setValues((prev) => ({
      ...prev,
      [e.target.id]: e.target.value,
    }));
  };

  const validateForm = () => {
    const { password, confirmPassword } = values;

    if (!password.trim()) {
      focusField("password");
      return "Enter your password";
    }

    if (!confirmPassword.trim()) {
      focusField("confirmPassword");
      return "Confirm your password";
    }

    if (!isPasswordMatch) {
      focusField("confirmPassword");
      return "Passwords do not match";
    }

    if (password.length < 8) {
      focusField("password");
      return "Password must be at least 8 characters";
    }

    if (password.length > 64) {
      focusField("password");
      return "Password cannot exceed 64 characters";
    }

    if (!/[A-Z]/.test(password)) {
      focusField("password");
      return "Add at least 1 uppercase letter";
    }

    if (!/[a-z]/.test(password)) {
      focusField("password");
      return "Add at least 1 lowercase letter";
    }

    if (!/\d/.test(password)) {
      focusField("password");
      return "Add at least 1 number";
    }

    if (!/[^A-Za-z\d]/.test(password)) {
      focusField("password");
      return "Add at least 1 special character";
    }

    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const error = validateForm();

    if (error) {
      toast.add({
        type: "error",
        description: error,
        priority: "high",
      });
      return;
    }

    try {
      await resetPassword({
        token,
        password: values.password,
      }).unwrap();

      toast.add({
        type: "success",
        title: "Password reset successful",
      });

      setValues({
        password: "",
        confirmPassword: "",
      });

      setShowPassword(false);
      setShowConfirm(false);

      navigate("/auth/login", { replace: true });
    } catch (error) {
      toast.add({
        type: "error",
        title: "Password reset failed",
        description: getErrorMessage(error),
        priority: "high",
      });
    }
  };

  return (
    <div className="space-y-12">
      <div className="space-y-3 text-center">
        <h1 className="text-2xl font-light tracking-wide sm:text-3xl">
          Reset Password
        </h1>

        <p className="text-sm text-muted-foreground">Enter your new password</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-10">
        {/* Password */}
        <div className="space-y-6">
          <Field data-disabled={isResetting}>
            <FieldLabel htmlFor="password">
              Password <span className="text-destructive">*</span>
            </FieldLabel>

            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your new password"
                autoComplete="new-password"
                value={values.password}
                onChange={handleChange}
                disabled={isResetting}
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                disabled={isResetting}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <FieldDescription>
              Choose a strong password for your account.
            </FieldDescription>
          </Field>

          <PasswordRequirements passwordRules={passwordRules} />

          <PasswordStrength
            password={values.password}
            passwordStrength={passwordStrength}
          />
        </div>

        {/* Confirm Password */}
        <Field
          data-disabled={isResetting}
          data-invalid={
            values.confirmPassword.trim() !== "" && !isPasswordMatch
          }
        >
          <FieldLabel htmlFor="confirmPassword">
            Confirm Password <span className="text-destructive">*</span>
          </FieldLabel>

          <div className="relative">
            <Input
              id="confirmPassword"
              type={showConfirm ? "text" : "password"}
              placeholder="Re-enter your new password"
              autoComplete="new-password"
              value={values.confirmPassword}
              onChange={handleChange}
              disabled={isResetting}
              aria-invalid={
                values.confirmPassword.trim() !== "" && !isPasswordMatch
              }
              aria-describedby={
                values.confirmPassword.trim() !== "" && !isPasswordMatch
                  ? "confirm-password-error"
                  : "confirm-password-description"
              }
              required
            />

            <button
              type="button"
              onClick={() => setShowConfirm((prev) => !prev)}
              disabled={isResetting}
              aria-label={
                showConfirm
                  ? "Hide confirmation password"
                  : "Show confirmation password"
              }
              aria-pressed={showConfirm}
              className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
            >
              {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {values.confirmPassword.trim() !== "" && !isPasswordMatch && (
            <p id="confirm-password-error" className="text-xs text-destructive">
              Passwords do not match
            </p>
          )}

          <FieldDescription id="confirm-password-description">
            Re-enter your password to confirm.
          </FieldDescription>
        </Field>

        {/* Actions */}
        <div className="space-y-4 pt-4">
          <Button
            type="submit"
            disabled={isResetting}
            className="w-full cursor-pointer"
          >
            {isResetting ? (
              <>
                <Spinner data-icon="inline-start" />
                Resetting...
              </>
            ) : (
              "Reset Password"
            )}
          </Button>

          <Button
            variant="secondary"
            type="button"
            onClick={() => navigate("/auth/login", { replace: true })}
            disabled={isResetting}
            className="w-full cursor-pointer"
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
};

export default ResetPassword;
