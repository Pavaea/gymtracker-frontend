import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { clearToken, getUsername } from "@/lib/auth";

export default function ProfilePage() {
  const navigate = useNavigate();

  function logOut() {
    clearToken();
    navigate("/login", { replace: true });
  }

  return (
    <main className="mx-auto max-w-[1200px] space-y-3 p-4 lg:space-y-4 lg:p-8">
      <h1 className="text-2xl font-semibold">Profile</h1>
      <div className="flex items-center justify-between gap-4 rounded-card border border-border bg-surface-1 p-4 lg:p-6">
        <div>
          <p className="text-sm text-fg-secondary">Signed in as</p>
          <p className="text-lg font-semibold">{getUsername()}</p>
        </div>
        <Button variant="secondary" onClick={logOut}>
          <LogOut strokeWidth={1.75} />
          Log out
        </Button>
      </div>
    </main>
  );
}
