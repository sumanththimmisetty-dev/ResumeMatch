import { Link, Navigate, NavLink } from "react-router-dom";
import { Show, UserButton, useAuth } from "@clerk/react";
import { motion } from "motion/react";
import { LayoutGrid, LogOut } from "lucide-react";
import Logo from "@/components/layout/Logo";
import { cn } from "@/lib/utils";
import { endSession } from "@/lib/session";
import { useState } from "react";

function UserMenu() {
  const { signOut } = useAuth();
  const [open, setOpen] = useState(false);

  const handleSignOut = async () => {
    setOpen(false);
    await endSession("/");
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        data-testid="user-menu-button"
        className="flex items-center gap-2 rounded-lg p-2 text-sm text-slate-300 hover:bg-white/10"
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="rounded-full bg-slate-200">
          <circle cx="12" cy="12" r="12" fill="#94A3B8" />
          <path d="M12 8a3 3 0 100 6 3 3 0 000-6zm0 10c-2.5 0-5 1.5-5 3.5v1h10v-1c0-2-2.5-3.5-5-3.5z" fill="#1E293B" />
        </svg>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-2 w-48 rounded-lg border border-white/10 bg-[#111420] p-1 shadow-xl">
          <button
            type="button"
            onClick={handleSignOut}
            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <LogOut className="size-4" />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Show when="signed-out">
        <Navigate to="/" replace />
      </Show>
      <Show when="signed-in">
        <div className="min-h-screen bg-background">
          <div className="pointer-events-none fixed inset-0 bg-grid opacity-60" />
          <div className="pointer-events-none fixed -top-40 right-[-10%] h-[480px] w-[480px] rounded-full bg-emerald-500/10 blur-[120px]" />
          <header className="sticky top-0 z-40 border-b border-white/10 bg-[#090A0F]/80 backdrop-blur-xl">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
              <div className="flex items-center gap-8">
                <Link to="/dashboard" data-testid="nav-logo-link">
                  <Logo />
                </Link>
                <nav className="hidden items-center gap-1 sm:flex">
                  <NavLink
                    to="/dashboard"
                    data-testid="nav-dashboard-link"
                    className={({ isActive }) =>
                      cn(
                        "flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm transition-colors duration-200",
                        isActive ? "bg-white/5 text-white" : "text-slate-400 hover:text-white",
                      )
                    }
                  >
                    <LayoutGrid className="size-4" /> Jobs
                  </NavLink>
                </nav>
              </div>
              <div data-testid="user-menu">
                <UserButton>
                  <UserMenu />
                </UserButton>
              </div>
            </div>
          </header>
          <motion.main
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10"
          >
            {children}
          </motion.main>
        </div>
      </Show>
    </>
  );
}
