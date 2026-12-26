"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, Search, Terminal, Flame, LogOut } from "lucide-react";
import type { User } from "@supabase/supabase-js";
import { Sidebar } from "./Sidebar";
import {
  getSupabaseClient,
  mergeLocalProgressToSupabase,
  signInWithOAuthProvider,
  signOutSupabase,
} from "@/lib/supabase";
import { loadProgress } from "@/lib/progress";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [streakDays, setStreakDays] = useState(7);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("iyaara.sidebar.collapsed");
      if (saved === "true") setCollapsed(true);
    } catch {
      // ignore storage errors
    }
    setStreakDays(loadProgress().streakDays);
  }, []);

  useEffect(() => {
    const client = getSupabaseClient();
    if (!client) return;

    client.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUser(data.user);
        void mergeLocalProgressToSupabase(data.user);
      }
    });

    const { data: sub } = client.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      if (nextUser) {
        void mergeLocalProgressToSupabase(nextUser);
      }
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setCollapsed((prev) => {
          const next = !prev;
          try {
            window.localStorage.setItem("iyaara.sidebar.collapsed", String(next));
          } catch {
            // ignore
          }
          return next;
        });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const toggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem("iyaara.sidebar.collapsed", String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleOAuth = async (provider: "github" | "google") => {
    const { error } = await signInWithOAuthProvider(provider);
    if (error) {
      setAuthNotice(error);
      setTimeout(() => setAuthNotice(null), 4000);
    }
  };

  const userInitials = user
    ? (
        (user.user_metadata?.user_name ||
          user.user_metadata?.full_name ||
          user.email ||
          "U") as string
      )
        .slice(0, 2)
        .toUpperCase()
    : "IY";

  return (
    <div className="flex min-h-screen bg-[#0B0D0E] text-[#F3F4F6]">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={toggleCollapse}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top utility bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#22272B] bg-[#0B0D0E]/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#22272B] bg-[#121517] text-[#9CA3AF] hover:bg-[#181C1F] hover:text-[#F3F4F6] lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="hidden items-center gap-2 rounded-lg border border-[#22272B] bg-[#121517] px-3 py-1.5 text-xs text-[#6B7280] sm:flex md:w-72">
              <Search className="h-3.5 w-3.5 text-[#6B7280]" />
              <span>Search tracks, problems, ROS 2...</span>
              <kbd className="ml-auto rounded border border-[#22272B] bg-[#0B0D0E] px-1.5 py-0.5 font-mono text-[10px] text-[#9CA3AF]">
                ⌘K
              </kbd>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/daily-problem"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#22272B] bg-[#121517] px-2.5 py-1.5 font-mono text-xs text-[#9CA3AF] transition-colors hover:border-[#2E353B] hover:bg-[#181C1F] hover:text-[#F3F4F6]"
            >
              <Flame className="h-3.5 w-3.5 text-[#10B981]" />
              <span className="tabular-nums text-[#F3F4F6]">{streakDays}d</span>
              <span className="hidden sm:inline">streak</span>
            </Link>

            <Link
              href="/labs"
              className="hidden items-center gap-1.5 rounded-lg border border-[#22272B] bg-[#121517] px-2.5 py-1.5 font-mono text-xs text-[#9CA3AF] transition-colors hover:border-[#2E353B] hover:bg-[#181C1F] hover:text-[#F3F4F6] md:inline-flex"
            >
              <Terminal className="h-3.5 w-3.5 text-[#10B981]" />
              <span>ROS 2 Jazzy</span>
            </Link>

            {user ? (
              <div className="flex items-center gap-2">
                <div
                  title={user.email ?? "Signed in"}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[#10B981]/40 bg-[#121517] font-mono text-xs font-semibold text-[#10B981]"
                >
                  {userInitials}
                </div>
                <button
                  type="button"
                  onClick={() => void signOutSupabase()}
                  title="Sign out"
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#22272B] bg-[#121517] px-2.5 text-xs text-[#9CA3AF] hover:bg-[#181C1F] hover:text-[#F3F4F6] cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void handleOAuth("github")}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#22272B] bg-[#121517] px-2.5 text-xs font-medium text-[#F3F4F6] transition-colors hover:border-[#2E353B] hover:bg-[#181C1F] cursor-pointer"
                >
                  <span>GitHub</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleOAuth("google")}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#22272B] bg-[#121517] px-2.5 text-xs font-medium text-[#F3F4F6] transition-colors hover:border-[#2E353B] hover:bg-[#181C1F] cursor-pointer"
                >
                  <span>Google</span>
                </button>
              </div>
            )}
          </div>
        </header>

        {authNotice && (
          <div className="border-b border-[#F59E0B]/30 bg-[#F59E0B]/10 px-4 py-2 font-mono text-xs text-[#F59E0B] sm:px-6 lg:px-8">
            {authNotice}
          </div>
        )}

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-[1280px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
