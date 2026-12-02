import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Eye, EyeOff, LockKeyhole, CheckCircle } from "lucide-react";

import { resetPassword } from "../../services/authService";

const resetPasswordSchema = yup.object({
  password: yup
    .string()
    .required("Password is required")
    .min(8, "Password must contain at least 8 characters")
    .matches(/[A-Z]/, "Include at least one uppercase letter")
    .matches(/[a-z]/, "Include at least one lowercase letter")
    .matches(/[0-9]/, "Include at least one number")
    .matches(/[^A-Za-z0-9]/, "Include at least one special character"),

  password_confirmation: yup
    .string()
    .required("Please confirm your password")
    .oneOf([yup.ref("password")], "Passwords do not match"),
});

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get("token");
  const email = searchParams.get("email");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(resetPasswordSchema),
  });

  const onSubmit = async (formData) => {
    setLoading(true);
    setServerError("");

    try {
      await resetPassword({
        token,
        email,
        ...formData,
      });

      setSuccess(true);
    } catch (error) {
      const validationErrors = error.response?.data?.errors;

      if (validationErrors) {
        const messages = Object.values(validationErrors).flat();
        setServerError(messages[0]);
      } else {
        setServerError(
          error.response?.data?.message ||
            "Unable to reset your password. Please try again.",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20";

  const labelClass = "mb-2 block text-sm font-medium text-gray-300";

  if (!token || !email) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10">
        <section className="w-full max-w-md rounded-2xl border border-white/10 bg-slate-900 p-8 text-center shadow-2xl">
          <h1 className="mb-3 font-heading text-2xl font-bold text-white">
            Invalid Reset Link
          </h1>

          <p className="mb-6 text-sm leading-6 text-gray-400">
            This password reset link is incomplete. Please request a new one.
          </p>

          <Link
            to="/forgot-password"
            className="inline-flex w-full items-center justify-center rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
          >
            Request New Link
          </Link>
        </section>
      </main>
    );
  }

  if (success) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10">
        <section className="w-full max-w-md rounded-2xl border border-white/10 bg-slate-900 p-8 text-center shadow-2xl">
          <CheckCircle className="mx-auto mb-5 h-16 w-16 text-emerald-400" />

          <h1 className="mb-3 font-heading text-2xl font-bold text-white">
            Password Reset Successful!
          </h1>

          <p className="mb-6 text-sm leading-6 text-gray-400">
            Your password has been updated. You can now sign in using your new
            password.
          </p>

          <button
            type="button"
            onClick={() => navigate("/login", { replace: true })}
            className="w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
          >
            Continue to Login
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-2xl sm:p-8">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-400">
            <LockKeyhole size={27} />
          </div>

          <h1 className="font-heading text-3xl font-bold text-white">
            Create New Password
          </h1>

          <p className="mt-2 text-sm text-gray-400">
            Choose a strong password for your TaskFlow account.
          </p>
        </div>

        {serverError && (
          <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label htmlFor="password" className={labelClass}>
              New Password
            </label>

            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your new password"
                autoComplete="new-password"
                className={`${inputClass} pr-12`}
                {...register("password")}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-white"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            {errors.password && (
              <p className="mt-1.5 text-xs text-red-400">
                {errors.password.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="password_confirmation" className={labelClass}>
              Confirm New Password
            </label>

            <div className="relative">
              <input
                id="password_confirmation"
                type={showConfirmation ? "text" : "password"}
                placeholder="Enter your new password again"
                autoComplete="new-password"
                className={`${inputClass} pr-12`}
                {...register("password_confirmation")}
              />

              <button
                type="button"
                onClick={() => setShowConfirmation(!showConfirmation)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-white"
                aria-label={
                  showConfirmation ? "Hide password" : "Show password"
                }
              >
                {showConfirmation ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            {errors.password_confirmation && (
              <p className="mt-1.5 text-xs text-red-400">
                {errors.password_confirmation.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Updating Password..." : "Reset Password"}
          </button>
        </form>

        <Link
          to="/login"
          className="mt-7 block text-center text-sm font-medium text-gray-400 transition hover:text-white"
        >
          Back to Login
        </Link>
      </section>
    </main>
  );
}

export default ResetPassword;
