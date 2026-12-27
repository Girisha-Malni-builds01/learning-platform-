"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, Search, Terminal, LogOut } from "lucide-react";
import type { User } from "@supabase/supabase-js";
import { Sidebar } from "./Sidebar";
import {
  getSupabaseClient,
  mergeLocalProgressToSupabase,
  signInWithOAuthProvider,
  signOutSupabase,
} from "@/lib/supabase";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("iyaara.sidebar.collapsed");
      if (saved === "true") setCollapsed(true);
    } catch {
      // ignore storage errors
    }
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
    <div className="flex min-h-screen bg-[#F4F4F0] text-[#0F172A]">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={toggleCollapse}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top utility bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#E2E5EC] bg-[#FFFFFF]/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E5EC] bg-[#F8F9FB] text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A] lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="hidden items-center gap-2 rounded-lg border border-[#E2E5EC] bg-[#F8F9FB] px-3 py-1.5 text-xs text-[#64748B] sm:flex md:w-72">
              <Search className="h-3.5 w-3.5 text-[#64748B]" />
              <span>Search projects, primers, ROS 2...</span>
              <kbd className="ml-auto rounded border border-[#E2E5EC] bg-[#FFFFFF] px-1.5 py-0.5 font-mono text-[10px] text-[#475569]">
                ⌘K
              </kbd>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/labs"
              className="hidden items-center gap-1.5 rounded-lg border border-[#E2E5EC] bg-[#F8F9FB] px-2.5 py-1.5 font-mono text-xs text-[#475569] transition-colors hover:border-[#CBD5E1] hover:bg-[#F1F5F9] hover:text-[#0F172A] md:inline-flex"
            >
              <Terminal className="h-3.5 w-3.5 text-[#2563EB]" />
              <span>ROS 2 Jazzy</span>
            </Link>

            {user ? (
              <div className="flex items-center gap-2">
                <div
                  title={user.email ?? "Signed in"}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[#BFDBFE] bg-[#EFF6FF] font-mono text-xs font-semibold text-[#2563EB]"
                >
                  {userInitials}
                </div>
                <button
                  type="button"
                  onClick={() => void signOutSupabase()}
                  title="Sign out"
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E2E5EC] bg-[#FFFFFF] px-2.5 text-xs text-[#475569] hover:bg-[#F8F9FB] hover:text-[#0F172A] cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void handleOAuth("github")}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E2E5EC] bg-[#FFFFFF] px-2.5 text-xs font-medium text-[#0F172A] shadow-xs transition-colors hover:border-[#CBD5E1] hover:bg-[#F8F9FB] cursor-pointer"
                >
                  <span>GitHub</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleOAuth("google")}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E2E5EC] bg-[#FFFFFF] px-2.5 text-xs font-medium text-[#0F172A] shadow-xs transition-colors hover:border-[#CBD5E1] hover:bg-[#F8F9FB] cursor-pointer"
                >
                  <span>Google</span>
                </button>
              </div>
            )}
          </div>
        </header>

        {authNotice && (
          <div className="border-b border-[#F59E0B]/30 bg-[#FEF3C7] px-4 py-2 font-mono text-xs text-[#92400E] sm:px-6 lg:px-8">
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
