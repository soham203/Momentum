import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthProvider";
import { GoogleIcon } from "./GoogleIcon";

interface AuthFormProps {
  mode: "login" | "signup";
}

export function AuthForm({ mode }: AuthFormProps) {
  const { signIn, signUp, signInWithGoogle } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);

  const isLogin = mode === "login";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (isLogin) {
        await signIn(email, password);
      } else {
        await signUp(email, password, name.trim());
      }
      // No manual navigate() here on purpose: PublicOnlyRoute redirects to
      // /dashboard reactively once AuthProvider's user state actually
      // updates (via Supabase's async onAuthStateChange). Navigating
      // immediately here raced ahead of that — ProtectedRoute would
      // momentarily still see user=null and bounce to /login before the
      // real redirect landed. Leaving `submitting` true keeps the button
      // disabled until the redirect happens.
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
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
      setError(err instanceof Error ? err.message : "Something went wrong");
      setGoogleSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-4">
      <div className="w-full max-w-sm border border-hairline p-8">
        <h1 className="font-serif text-3xl text-ink">{isLogin ? "Welcome back." : "Start tracking."}</h1>
        <p className="mt-2 text-sm text-ink-soft">
          {isLogin ? "Sign in to pick up where you left off." : "Create an account to begin building streaks."}
        </p>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={googleSubmitting}
          className="mt-6 flex w-full items-center justify-center gap-2 border border-hairline px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-ink disabled:opacity-60"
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
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="border border-hairline bg-paper px-3 py-2 text-ink outline-none focus:border-ink"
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
              className="border border-hairline bg-paper px-3 py-2 text-ink outline-none focus:border-ink"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-ink-soft">Password</span>
            <input
              type="password"
              required
              minLength={6}
              autoComplete={isLogin ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="border border-hairline bg-paper px-3 py-2 text-ink outline-none focus:border-ink"
            />
          </label>

          {error && <p className="text-sm text-accent">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 bg-accent px-4 py-2.5 text-sm font-medium text-paper transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {submitting ? "Please wait…" : isLogin ? "Sign in" : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-soft">
          {isLogin ? (
            <>
              New here?{" "}
              <Link to="/signup" className="font-medium text-accent hover:underline">
                Create an account
              </Link>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <Link to="/login" className="font-medium text-accent hover:underline">
                Sign in
              </Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
