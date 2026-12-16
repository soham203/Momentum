import { useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthProvider";
import { getErrorMessage } from "../lib/errors";
import { MIN_PASSWORD_LENGTH } from "../lib/password";
import { AuthCard } from "./AuthCard";
import { GoogleIcon } from "./GoogleIcon";

interface AuthFormProps {
  mode: "login" | "signup";
}

export function AuthForm({ mode }: AuthFormProps) {
  const { signIn, signUp, signInWithGoogle } = useAuth();
  const { state } = useLocation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(false);

  const isLogin = mode === "login";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (isLogin) {
        await signIn(email, password);
      } else if (await signUp(email, password, name.trim())) {
        setAwaitingConfirmation(true);
      }
      // No manual navigate() here on purpose: PublicOnlyRoute redirects
      // reactively once AuthProvider's user state actually updates (via
      // Supabase's async onAuthStateChange). Navigating immediately here
      // raced ahead of that — ProtectedRoute would momentarily still see
      // user=null and bounce to /login before the real redirect landed.
      // Leaving `submitting` true keeps the button disabled until then.
    } catch (err) {
      setError(getErrorMessage(err));
      setSubmitting(false);
    }
  }

  async function handleGoogle() {
    setError(null);
    setGoogleSubmitting(true);
    try {
      // Redirects the browser to Google; on success the page navigates away
      // and back, so there's no further state to set here on the happy path.
      await signInWithGoogle();
    } catch (err) {
      setError(getErrorMessage(err));
      setGoogleSubmitting(false);
    }
  }

  if (awaitingConfirmation) {
    return (
      <AuthCard
        title="Check your email."
        subtitle={
          <>
            We sent a confirmation link to <span className="font-medium text-ink">{email}</span>. Open it to finish
            creating your account. If it isn't there in a few minutes, check your spam folder.
          </>
        }
      >
        <p className="mt-4 text-sm text-ink-soft">
          Already have an account with this email?{" "}
          <Link to="/login" className="text-link">
            Sign in
          </Link>
        </p>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title={isLogin ? "Welcome back." : "Start tracking."}
      subtitle={isLogin ? "Sign in to pick up where you left off." : "Create an account to begin building streaks."}
    >
      <button
        type="button"
        onClick={handleGoogle}
        disabled={googleSubmitting}
        className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 border border-hairline px-4 text-sm font-medium text-ink transition-colors hover:border-ink disabled:opacity-60"
      >
        <GoogleIcon size={16} />
        {googleSubmitting ? "Redirecting…" : "Continue with Google"}
      </button>

      <div className="my-5 flex items-center gap-3 text-xs text-ink-soft">
        <div className="h-px flex-1 bg-hairline" />
        <span>or</span>
        <div className="h-px flex-1 bg-hairline" />
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {!isLogin && (
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-ink-soft">Name</span>
            <input
              type="text"
              required
              maxLength={80}
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="field"
            />
          </label>
        )}
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="text-ink-soft">Email</span>
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="field"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="text-ink-soft">Password{!isLogin && ` (at least ${MIN_PASSWORD_LENGTH} characters)`}</span>
          <input
            type="password"
            required
            // Not enforced at sign-in: older accounts may have shorter passwords.
            minLength={isLogin ? undefined : MIN_PASSWORD_LENGTH}
            autoComplete={isLogin ? "current-password" : "new-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="field"
          />
        </label>

        {error && (
          <p role="alert" className="text-sm text-accent">
            {error}
          </p>
        )}

        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting ? "Please wait…" : isLogin ? "Sign in" : "Create account"}
        </button>
      </form>

      <div className="mt-4 flex flex-col items-center text-sm text-ink-soft">
        {isLogin && (
          <Link to="/forgot-password" className="text-link">
            Forgot your password?
          </Link>
        )}
        <p>
          {isLogin ? "New here?" : "Already have an account?"}{" "}
          <Link to={isLogin ? "/signup" : "/login"} state={state} className="text-link">
            {isLogin ? "Create an account" : "Sign in"}
          </Link>
        </p>
      </div>
    </AuthCard>
  );
}
