import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle, Mail, RefreshCw } from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { resendVerificationEmail } from "../../services/authService";

function EmailVerified() {
  const [searchParams] = useSearchParams();
  const { user, refreshUser } = useAuth();

  const status = searchParams.get("status");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (status === "success" || status === "already-verified") {
      refreshUser();
    }
  }, [status]);

  const handleResend = async () => {
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await resendVerificationEmail();
      setMessage(response.message);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to resend the verification email. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const verified = status === "success" || status === "already-verified";

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-white/10 bg-slate-900 p-8 text-center shadow-2xl">
        {verified ? (
          <>
            <CheckCircle className="mx-auto mb-5 h-16 w-16 text-emerald-400" />

            <h1 className="mb-3 font-heading text-2xl font-bold text-white">
              Email Verified!
            </h1>

            <p className="mb-6 text-sm leading-6 text-gray-400">
              Your email address has been successfully verified. Your TaskFlow
              account is ready.
            </p>

            <Link
              to={user ? "/" : "/login"}
              className="inline-flex w-full items-center justify-center rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
            >
              Continue to TaskFlow
            </Link>
          </>
        ) : (
          <>
            <Mail className="mx-auto mb-5 h-16 w-16 text-indigo-400" />

            <h1 className="mb-3 font-heading text-2xl font-bold text-white">
              Verify Your Email
            </h1>

            <p className="mb-6 text-sm leading-6 text-gray-400">
              Your email address has not been verified yet. Please check your
              inbox for the verification link.
            </p>

            {message && (
              <div className="mb-5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
                {message}
              </div>
            )}

            {error && (
              <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                {error}
              </div>
            )}

            {user && (
              <button
                type="button"
                onClick={handleResend}
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw size={17} />
                {loading ? "Sending..." : "Resend Verification Email"}
              </button>
            )}

            <Link
              to="/login"
              className="mt-6 block text-sm font-medium text-gray-400 transition hover:text-white"
            >
              Back to Login
            </Link>
          </>
        )}
      </section>
    </main>
  );
}

export default EmailVerified;
