import * as React from "react";
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import WakeHint from "@/components/wake-hint";
import { getToken, saveToken } from "@/lib/auth";

export default function SignUpPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (getToken()) return <Navigate to="/workout" replace />;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (res.status === 409) {
        setError("That username is taken.");
        return;
      }
      if (!res.ok) {
        setError(`Sign-up failed (${res.status}).`);
        return;
      }

      const { token } = (await res.json()) as { token: string };
      saveToken(token);
      navigate("/workout", { replace: true });
    } catch {
      setError("Can't reach the server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm space-y-4 rounded-card border border-border bg-surface-1 p-4 lg:p-6"
      >
        <h1 className="text-2xl font-semibold">Create account</h1>

        <div className="space-y-2">
          <Label htmlFor="username">Username</Label>
          <Input
            id="username"
            autoComplete="username"
            autoCapitalize="none"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            pattern="[a-zA-Z0-9_.\-]{3,30}"
            aria-describedby="username-hint"
            required
            disabled={loading}
          />
          <p id="username-hint" className="text-xs text-fg-muted">
            3 to 30 characters: letters, numbers, dots, dashes or underscores.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            maxLength={72}
            aria-describedby="password-hint"
            required
            disabled={loading}
          />
          <p id="password-hint" className="text-xs text-fg-muted">
            At least 8 characters.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-control bg-danger-subtle px-3 py-2 text-sm text-danger"
          >
            <CircleAlert className="size-5 shrink-0" strokeWidth={1.75} />
            {error}
          </div>
        )}

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Creating account…" : "Create account"}
        </Button>

        <WakeHint waiting={loading} />

        <p className="text-center text-sm text-fg-secondary">
          Already have an account?{" "}
          <Link to="/login" className="rounded-sm text-fg underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-gold">
            Sign in
          </Link>
        </p>
      </form>
    </main>
  );
}
