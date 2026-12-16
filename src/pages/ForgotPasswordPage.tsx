import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { AuthCard } from "../components/AuthCard";
import { useAuth } from "../context/AuthProvider";
import { getErrorMessage } from "../lib/errors";

export function ForgotPasswordPage() {
  const { requestPasswordReset } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setStatus("sending");
    try {
      await requestPasswordReset(email);
      setStatus("sent");
    } catch (err) {
      setError(getErrorMessage(err));
      setStatus("idle");
    }
  }

  const sent = status === "sent";

  return (
    <AuthCard
      title={sent ? "Check your email." : "Reset your password."}
      subtitle={
        sent
          ? `If ${email} has an account, a reset link is on its way.`
          : "Enter your email and we'll send you a link to choose a new one."
      }
    >
      {!sent && (
        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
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
          {error && (
            <p role="alert" className="text-sm text-accent">
              {error}
            </p>
          )}
          <button type="submit" disabled={status === "sending"} className="btn-primary">
            {status === "sending" ? "Sending…" : "Send reset link"}
          </button>
        </form>
      )}
      <Link to="/login" className="text-link mt-4">
        Back to sign in
      </Link>
    </AuthCard>
  );
}
