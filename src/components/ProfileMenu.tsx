import { Link } from "react-router-dom";
import { LogOut, Settings, UserRound } from "lucide-react";
import { Popover } from "./Popover";
import { useAuth } from "../context/AuthProvider";
import { useProfile } from "../hooks/useProfile";
import { showToast } from "../lib/toast";

const itemClass = "flex min-h-12 w-full items-center gap-3 px-4 text-sm text-ink hover:bg-accent-soft/40";

export function ProfileMenu() {
  const { user, signOut } = useAuth();
  const { data: profile } = useProfile();

  return (
    <Popover label="Account" icon={<UserRound size={20} />}>
      {(close) => (
        <>
          <div className="border-b border-hairline px-4 py-3">
            <p className="truncate font-serif text-lg text-ink">{profile?.display_name || "Your account"}</p>
            <p className="truncate text-xs text-ink-soft">{user?.email}</p>
          </div>
          <Link to="/settings" onClick={close} className={`${itemClass} border-b border-hairline`}>
            <Settings size={16} className="text-ink-soft" />
            Settings
          </Link>
          <button
            onClick={() => signOut().catch(() => showToast("Couldn't sign out. Please try again.", { tone: "error" }))}
            className={itemClass}
          >
            <LogOut size={16} className="text-ink-soft" />
            Sign out
          </button>
        </>
      )}
    </Popover>
  );
}
