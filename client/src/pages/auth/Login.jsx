import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useLoginUserMutation } from "@/features/auth/authApi";
import { setCredentials } from "@/features/auth/authSlice";
import focusField from "@/utils/focus-field.utils";
import { getErrorMessage } from "@/utils/get-error-message.utils";
import { toast } from "@/utils/toast";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const [userData, setUserData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);

  const [loginUser, { isLoading: isSigningIn }] = useLoginUserMutation();

  const isEmailValid = /\S+@\S+\.\S+/.test(userData.email);

  const handleChange = (e) => {
    setUserData((prev) => ({ ...prev, [e.target.id]: e.target.value }));
  };

  const validateForm = () => {
    const { email, password } = userData;

    if (!email.trim()) {
      focusField("email");
      return "Enter your email";
    }

    if (!isEmailValid) {
      focusField("email");
      return "Invalid email format";
    }

    if (!password.trim()) {
      focusField("password");
      return "Enter your password";
    }

    return null;
  };

  const handleLogin = async (e) => {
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
      const res = await loginUser({
        ...userData,
        email: userData.email.trim(),
      }).unwrap();

      dispatch(setCredentials(res.data.user));

      toast.add({
        type: "success",
        title: "Logged in successfully 🎉",
      });

      setUserData({
        email: "",
        password: "",
      });
      setShowPassword(false);

      const from = location.state?.from;
      const destination = typeof from?.pathname === "string" && /^\/dashboard(?:\/|$)/.test(from.pathname)
        ? from.pathname + (from.search || "") + (from.hash || "")
        : "/dashboard";
      navigate(destination, { replace: true });
    } catch (error) {
      toast.add({
        type: "error",
        title: "Failed to login",
        description: getErrorMessage(error),
        priority: "high",
      });
    }
  };

  return (
    <div className="space-y-12">
      <div className="space-y-3 text-center">
        <h1 className="text-2xl font-light tracking-wide sm:text-3xl">
          Sign In
        </h1>

        <p className="text-sm text-muted-foreground">Welcome back</p>
      </div>

      <form onSubmit={handleLogin} noValidate className="space-y-10">
        <Field
          data-disabled={isSigningIn}
          data-invalid={!isEmailValid && userData.email.trim() !== ""}
        >
          <FieldLabel htmlFor="email">
            Email <span className="text-destructive">*</span>
          </FieldLabel>

          <Input
            id="email"
            type="email"
            placeholder="Enter your email"
            autoComplete="email"
            value={userData.email}
            onChange={handleChange}
            disabled={isSigningIn}
            aria-invalid={!isEmailValid && userData.email.trim() !== ""}
            aria-describedby={
              !isEmailValid && userData.email.trim() !== ""
                ? "email-error"
                : "email-description"
            }
            required
          />

          {userData.email.trim() !== "" && !isEmailValid && (
            <p id="email-error" className="text-xs text-destructive">
              Invalid email
            </p>
          )}

          <FieldDescription id="email-description">
            Enter the email associated with your account.
          </FieldDescription>
        </Field>

        <div className="space-y-6">
          <Field data-disabled={isSigningIn}>
            <FieldLabel htmlFor="password">
              Password <span className="text-destructive">*</span>
            </FieldLabel>

            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                autoComplete="current-password"
                value={userData.password}
                onChange={handleChange}
                disabled={isSigningIn}
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                disabled={isSigningIn}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <div className="flex items-center justify-between">
              <FieldDescription>Enter your account password.</FieldDescription>

              <Button
                disabled={isSigningIn}
                type="button"
                variant="link"
                onClick={() => navigate("/auth/forgot-password")}
                className="h-auto cursor-pointer p-0 text-sm"
              >
                Forgot password?
              </Button>
            </div>
          </Field>
        </div>

        <div className="space-y-4 pt-4">
          <Button
            disabled={isSigningIn}
            type="submit"
            className="w-full cursor-pointer"
          >
            {isSigningIn ? (
              <>
                <Spinner data-icon="inline-start" />
                Signing in...
              </>
            ) : (
              "Sign in"
            )}
          </Button>

          <Button
            disabled={isSigningIn}
            variant="secondary"
            type="button"
            onClick={() => navigate("/")}
            className="w-full cursor-pointer"
          >
            Cancel
          </Button>
        </div>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Don't have an account?{" "}
        <Button
          type="button"
          onClick={() => navigate("/auth/register")}
          variant="link"
          className="cursor-pointer"
        >
          Sign up
        </Button>
      </p>
    </div>
  );
};

export default Login;
