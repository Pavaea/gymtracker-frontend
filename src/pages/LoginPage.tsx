import * as React from "react";
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import WakeHint from "@/components/wake-hint";
import { getToken, saveToken } from "@/lib/auth";

export default function LoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [signedIn] = useState(() => getToken() !== null);

  if (signedIn) return <Navigate to="/workout" replace />;

  async function tryDemo() {
    setError(null);
    setLoading(true);

    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/demo`, { method: "POST" });

      if (res.status === 429) {
        setError("You've started two demos this hour. Try again later.");
        return;
      }
      if (res.status === 503) {
        setError("All demo slots are in use. Try again in a while.");
        return;
      }
      if (!res.ok) {
        setError(`Couldn't start the demo (${res.status}).`);
        return;
      }

      const { token } = (await res.json()) as { token: string };
      saveToken(token);
      navigate("/progress", { replace: true });
    } catch {
      setError("Can't reach the server.");
    } finally {
      setLoading(false);
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (res.status === 401) {
        setError("Wrong username or password.");
        return;
      }
      if (!res.ok) {
        setError(`Login failed (${res.status}).`);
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
        <h1 className="text-2xl font-semibold">GymTracker</h1>

        <div className="space-y-2">
          <Label htmlFor="username">Username</Label>
          <Input
            id="username"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            disabled={loading}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={loading}
          />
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
          {loading ? "Signing in…" : "Sign in"}
        </Button>

        <Button type="button" variant="secondary" className="w-full" disabled={loading} onClick={tryDemo}>
          Try the demo
        </Button>

        <WakeHint waiting={loading} />

        <p className="text-center text-sm text-fg-secondary">
          No account yet?{" "}
          <Link to="/signup" className="rounded-sm text-fg underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-gold">
            Create one
          </Link>
        </p>
      </form>
    </main>
  );
}
