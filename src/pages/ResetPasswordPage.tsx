import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthCard } from "../components/AuthCard";
import { PageLoading } from "../components/PageLoading";
import { useAuth } from "../context/AuthProvider";
import { getErrorMessage } from "../lib/errors";
import { MIN_PASSWORD_LENGTH } from "../lib/password";
import { showToast } from "../lib/toast";

export function ResetPasswordPage() {
  const { user, loading, updatePassword } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (loading) return <PageLoading />;

  // Opening the emailed link signs the user in; no user means it didn't work.
  if (!user) {
    return (
      <AuthCard title="This link has expired." subtitle="Reset links only work once, and for a limited time.">
        <Link to="/forgot-password" className="btn-primary mt-6">
          Send a new link
        </Link>
      </AuthCard>
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await updatePassword(password);
      showToast("Password updated.");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
      setSubmitting(false);
    }
  }

  return (
    <AuthCard title="Choose a new password." subtitle={`For ${user.email}`}>
      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="text-ink-soft">New password (at least {MIN_PASSWORD_LENGTH} characters)</span>
          <input
            type="password"
            required
            minLength={MIN_PASSWORD_LENGTH}
            autoComplete="new-password"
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
          {submitting ? "Saving…" : "Save password"}
        </button>
      </form>
    </AuthCard>
  );
}
